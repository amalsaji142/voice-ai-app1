import { useNavigation } from '@react-navigation/native';
import { DrawerNavigationProp } from '@react-navigation/drawer';

export function useDrawer() {
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  return {
    open: () => navigation.openDrawer(),
    close: () => navigation.closeDrawer(),
  };
}