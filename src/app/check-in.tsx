import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { CheckInScreen } from '@/features/check-in/check-in-screen';
import { useTablet } from '@/tablet/tablet-context';

export default function CheckInRoute() {
  const params = useLocalSearchParams<{ classId: string; type: string; method: string }>();
  const { data } = useTablet();
  const [cls] = useState(() => data?.classes.find((c) => c.id === params.classId));

  if (!cls) return <Redirect href="/" />;
  return (
    <CheckInScreen
      cls={cls}
      type={params.type === 'Out' ? 'Out' : 'In'}
      method={params.method === 'qr' ? 'qr' : 'manual'}
    />
  );
}
