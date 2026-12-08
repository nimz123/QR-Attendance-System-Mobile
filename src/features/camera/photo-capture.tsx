import { CameraView } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, Message } from '@/components/ui';

import { CameraModal } from './camera-modal';

type Props = {
  title: string;
  /** Receives a JPEG data URI about 640 px wide. */
  onCaptured: (dataUri: string) => void;
  onClose: () => void;
  onTouch?: () => void;
};

export function PhotoCapture({ title, onCaptured, onClose, onTouch }: Props) {
  const camera = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function capture() {
    if (!camera.current) return;
    setBusy(true);
    setError('');
    try {
      const picture = await camera.current.takePictureAsync({ quality: 0.9 });
      const image = await ImageManipulator.manipulate(picture.uri)
        .resize({ width: 640 })
        .renderAsync();
      const saved = await image.saveAsync({
        format: SaveFormat.JPEG,
        compress: 0.75,
        base64: true,
      });
      if (!saved.base64) throw new Error('No image data');
      onCaptured(`data:image/jpeg;base64,${saved.base64}`);
    } catch {
      setError('Could not take the photo. Please try again.');
      setBusy(false);
    }
  }

  return (
    <CameraModal
      title={title}
      onClose={onClose}
      onTouch={onTouch}
      camera={
        <CameraView
          ref={camera}
          style={StyleSheet.absoluteFill}
          facing="front"
          onCameraReady={() => setReady(true)}
          onMountError={({ message }) => setError(message)}
        />
      }>
      {error ? <Message kind="error">{error}</Message> : null}
      <Button
        label="Capture Attendance Photo"
        disabled={!ready}
        loading={busy}
        onPress={capture}
      />
    </CameraModal>
  );
}
