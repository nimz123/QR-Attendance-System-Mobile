import { HomeScreen } from '@/features/home/home-screen';
import { SetupScreen } from '@/features/setup/setup-screen';
import { useTablet } from '@/tablet/tablet-context';

export default function Index() {
  const { status } = useTablet();
  return status === 'ready' ? <HomeScreen /> : <SetupScreen />;
}
