import { useCameraPermissions } from 'expo-camera';
import type { ReactNode } from 'react';
import { ActivityIndicator, Linking, Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';

type Props = {
  title: string;
  onClose: () => void;
  /** Rendered only once camera access is granted. */
  camera: ReactNode;
  /** Controls that stay usable without camera access. */
  children?: ReactNode;
  /** Called on every touch, to keep an idle timeout from firing. */
  onTouch?: () => void;
};

/** Full-screen camera overlay with the permission states handled. */
export function CameraModal({ title, onClose, camera, children, onTouch }: Props) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}>
      <View
        onTouchStart={onTouch}
        style={[
          styles.root,
          {
            paddingTop: insets.top + 12,
            paddingBottom: insets.bottom + 12,
            paddingLeft: insets.left + 16,
            paddingRight: insets.right + 16,
          },
        ]}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.preview}>
          {!permission ? (
            <ActivityIndicator color={Colors.focus} />
          ) : permission.granted ? (
            camera
          ) : (
            <View style={styles.denied}>
              <Text style={styles.text}>
                {permission.canAskAgain
                  ? 'Camera access is needed for this step.'
                  : 'Camera access is turned off. Allow it in the device settings.'}
              </Text>
              <Button
                label={permission.canAskAgain ? 'Allow Camera' : 'Open Settings'}
                onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
              />
            </View>
          )}
        </View>
        {children}
        <Button label="Cancel" variant="secondary" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.card, gap: 12 },
  title: { fontFamily: Fonts.heading, fontSize: 22, color: Colors.white, textAlign: 'center' },
  preview: {
    flex: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
    backgroundColor: Colors.field,
    justifyContent: 'center',
  },
  denied: { padding: 24, gap: 16 },
  text: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.text, textAlign: 'center' },
});
