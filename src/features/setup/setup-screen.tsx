import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { errorMessage } from '@/api/client';
import { Screen } from '@/components/screen';
import { Button, Card, Heading, Message } from '@/components/ui';
import { Colors, Fonts } from '@/constants/theme';
import { QrScanner } from '@/features/camera/qr-scanner';
import { useTablet } from '@/tablet/tablet-context';

export function SetupScreen() {
  const { setup, notice, showNotice } = useTablet();
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function connect(code: string) {
    setScanning(false);
    setBusy(true);
    try {
      await setup(code);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Card>
        <Heading title="Set Up Tablet" />
        <Text style={styles.text}>
          Teachers: open Tablet Setup on the website, then scan your QR code with this tablet.
        </Text>
        {notice ? <Message kind={notice.kind}>{notice.text}</Message> : null}
        {error ? <Message kind="error">{error}</Message> : null}
        <Button
          label="Scan Teacher QR"
          loading={busy}
          loadingLabel="Setting up..."
          onPress={() => {
            setError('');
            showNotice(null);
            setScanning(true);
          }}
        />
      </Card>
      {scanning ? (
        <QrScanner
          title="Scan Teacher QR"
          kind="tablet-setup"
          initialFacing="back"
          onCode={connect}
          onClose={() => setScanning(false)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    fontFamily: Fonts.semiBold,
    fontSize: 18,
    lineHeight: 26,
    color: Colors.text,
    textAlign: 'center',
  },
});
