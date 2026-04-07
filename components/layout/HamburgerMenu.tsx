import { useState, useCallback } from 'react';
import {
  Text,
  TouchableOpacity,
  Modal,
  Pressable,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import {
  MenuIcon,
  GearIcon,
  LockIcon,
  ChevronRightIcon,
} from '@/components/icons';

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

function MenuItem({ icon, label, onPress }: MenuItemProps) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.6}
    >
      {icon}
      <Text style={styles.menuLabel}>{label}</Text>
      <ChevronRightIcon width={14} height={14} color={Colors.textLight} />
    </TouchableOpacity>
  );
}

export function HamburgerMenu() {
  const [visible, setVisible] = useState(false);

  const close = useCallback(() => setVisible(false), []);

  const handleSettings = useCallback(() => {
    close();
    router.push('/settings' as never);
  }, [close]);

  const handleLogin = useCallback(() => {
    close();
    // TODO: ログイン/ログアウト機能の実装
  }, [close]);

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={styles.trigger}
      >
        <MenuIcon width={22} height={22} color={Colors.text} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <Pressable style={styles.overlay} onPress={close}>
          <Pressable style={styles.menu} onPress={(e) => e.stopPropagation()}>
            <MenuItem
              icon={<GearIcon width={16} height={16} color={Colors.textLight} />}
              label="設定"
              onPress={handleSettings}
            />
            <MenuItem
              icon={<LockIcon width={16} height={16} color={Colors.textLight} />}
              label="ログイン"
              onPress={handleLogin}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    padding: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menu: {
    position: 'absolute',
    top: 100,
    right: 16,
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingVertical: 4,
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuLabel: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.text,
  },
});
