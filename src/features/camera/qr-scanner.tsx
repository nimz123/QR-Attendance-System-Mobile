import { CameraView, type CameraType } from 'expo-camera';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button, Message } from '@/components/ui';
import { readQr, type QrKind } from '@/tablet/qr';

import { CameraModal } from './camera-modal';

type Props = {
  title: string;
  kind: QrKind;
  initialFacing: CameraType;
  /** Called once, with the code inside a QR of the wanted kind. */
  onCode: (code: string) => void;
  onClose: () => void;
  onTouch?: () => void;
};

export function QrScanner({ title, kind, initialFacing, onCode, onClose, onTouch }: Props) {
  const [facing, setFacing] = useState<CameraType>(initialFacing);
  const [error, setError] = useState('');
  // The camera reports the same code many times a second.
  const done = useRef(false);

  function handle(raw: string) {
    if (done.current) return;
    const qr = readQr(raw, kind);
    if ('error' in qr) {
      setError(qr.error);
      return;
    }
    done.current = true;
    onCode(qr.code);
  }

  return (
    <CameraModal
      title={title}
      onClose={onClose}
      onTouch={onTouch}
      camera={
        <CameraView
          style={StyleSheet.absoluteFill}
          facing={facing}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => handle(data)}
          onMountError={({ message }) => setError(message)}
        />
      }>
      {error ? <Message kind="error">{error}</Message> : null}
      <Button
        label="Switch Camera"
        variant="secondary"
        onPress={() => setFacing((f) => (f === 'front' ? 'back' : 'front'))}
      />
    </CameraModal>
  );
}
