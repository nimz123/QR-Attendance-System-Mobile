import { useState } from 'react';

import { errorMessage } from '@/api/client';
import { Button, Card, Heading, Message } from '@/components/ui';
import { QrScanner } from '@/features/camera/qr-scanner';
import { useTablet } from '@/tablet/tablet-context';

/** Scan another teacher's QR. A failed or cancelled scan keeps the current teacher. */
export function ChangeTeacher({ onClose }: { onClose: () => void }) {
  const { setup } = useTablet();
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function change(code: string) {
    setScanning(false);
    setBusy(true);
    try {
      await setup(code);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <Card>
      <Heading
        title="Change Teacher"
        subtitle="To disconnect this tablet, open Tablet Setup on the website."
      />
      {error ? <Message kind="error">{error}</Message> : null}
      <Button
        label="Scan New Teacher QR"
        loading={busy}
        loadingLabel="Setting up..."
        onPress={() => {
          setError('');
          setScanning(true);
        }}
      />
      <Button label="Close" variant="secondary" disabled={busy} onPress={onClose} />
      {scanning ? (
        <QrScanner
          title="Scan Teacher QR"
          kind="tablet-setup"
          initialFacing="back"
          onCode={change}
          onClose={() => setScanning(false)}
        />
      ) : null}
    </Card>
  );
}
