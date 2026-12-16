import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ComponentProps, ReactNode, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, shadow, space, type } from "../lib/theme";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export const column: ViewStyle = {
  width: "100%",
  maxWidth: 640,
  alignSelf: "center",
};

/** Scrolling screen that respects the notch and the keyboard. */
export function Screen({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={s.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          column,
          { padding: space.xl, paddingTop: insets.top + space.lg },
        ]}
      >
        {children}
      </ScrollView>
      {footer && (
        <View
          style={[
            s.footer,
            { paddingBottom: Math.max(insets.bottom, space.lg) },
          ]}
        >
          <View style={column}>{footer}</View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

export function AppHeader({
  title,
  back,
  subtitle,
}: {
  title: string;
  back?: boolean;
  subtitle?: string;
}) {
  const router = useRouter();
  return (
    <View style={{ marginBottom: space.lg }}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
          style={s.back}
        >
          <Ionicons name="arrow-back" size={22} color={colors.navy} />
        </Pressable>
      )}
      <Text accessibilityRole="header" style={type.screen}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[type.support, { marginTop: space.xs }]}>{subtitle}</Text>
      )}
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "gold" | "navy" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({
  label,
  onPress,
  variant = "gold",
  loading,
  disabled,
  style,
}: ButtonProps) {
  const box = {
    gold: { backgroundColor: colors.gold },
    navy: { backgroundColor: colors.navy },
    outline: { borderWidth: 1.5, borderColor: colors.navy },
    danger: { backgroundColor: colors.error },
  }[variant];
  const fg =
    variant === "navy" || variant === "danger" ? colors.white : colors.navy;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.button,
        box,
        (pressed || disabled || loading) && { opacity: 0.7 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[s.buttonText, { color: fg }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function FormInput({
  label,
  error,
  hint,
  icon,
  secure,
  ...input
}: TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  icon?: IconName;
  secure?: boolean;
}) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={[type.label, { marginBottom: 6 }]}>{label}</Text>
      <View
        style={[
          s.field,
          focused && { borderColor: colors.navy },
          !!error && { borderColor: colors.error },
        ]}
      >
        {icon && <Ionicons name={icon} size={18} color={colors.muted} />}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#9aa1ad"
          {...input}
          secureTextEntry={secure && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={s.input}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
            onPress={() => setHidden(!hidden)}
            hitSlop={12}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>
      {error ? (
        <Text style={s.fieldError}>{error}</Text>
      ) : hint ? (
        <Text style={s.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.chip, selected && s.chipOn]}
    >
      <Text style={[s.chipText, selected && { color: colors.white }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Message({
  text,
  kind = "error",
}: {
  text: string;
  kind?: "error" | "success" | "info";
}) {
  if (!text) return null;
  const [bg, fg, icon] = {
    error: [colors.errorBg, "#a71d2a", "alert-circle"],
    success: [colors.successBg, "#0f5c38", "checkmark-circle"],
    info: [colors.lightBlue, colors.navy, "information-circle"],
  }[kind] as [string, string, IconName];
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[s.message, { backgroundColor: bg }]}
    >
      <Ionicons name={icon} size={18} color={fg} />
      <Text style={{ flex: 1, color: fg, fontSize: 14, lineHeight: 20 }}>
        {text}
      </Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const [bg, fg] = (
    {
      pending: [colors.warningBg, "#8a5a0b"],
      confirmed: [colors.successBg, "#0f5c38"],
      available: [colors.successBg, "#0f5c38"],
      cancelled: [colors.errorBg, "#a71d2a"],
      completed: [colors.lightBlue, colors.navy],
    } as Record<string, string[]>
  )[status.toLowerCase()] ?? [colors.lightBlue, colors.navy];
  return (
    <View style={[s.badge, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: "700" }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Text>
    </View>
  );
}

export function LoadingView() {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.navy} />
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
  onAction,
}: {
  icon: IconName;
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={{ alignItems: "center", padding: space.xxl }}>
      <View style={s.emptyArch}>
        <Ionicons name={icon} size={30} color={colors.navy} />
      </View>
      <Text style={[type.section, { textAlign: "center" }]}>{title}</Text>
      <Text style={[type.support, { textAlign: "center", marginTop: 6 }]}>
        {text}
      </Text>
      {action && onAction && (
        <PrimaryButton
          label={action}
          onPress={onAction}
          style={{ marginTop: space.lg }}
        />
      )}
    </View>
  );
}

export function Row({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View style={s.row}>
      <Text style={strong ? [type.body, { fontWeight: "700" }] : type.support}>
        {label}
      </Text>
      <Text
        style={[
          type.body,
          { flexShrink: 1, textAlign: "right" },
          strong && { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

export function ConfirmDialog({
  visible,
  title,
  text,
  confirmLabel,
  cancelLabel,
  loading,
  error,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  loading?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const close = () => {
    if (!loading) onCancel();
  };
  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={close}
    >
      <View style={s.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="Close"
        />
        <View style={s.dialog}>
          <Text style={type.section}>{title}</Text>
          <Text style={[type.body, { marginVertical: space.md }]}>{text}</Text>
          <Message text={error ?? ""} />
          <PrimaryButton
            label={confirmLabel}
            variant="danger"
            loading={loading}
            onPress={onConfirm}
          />
          <PrimaryButton
            label={cancelLabel}
            variant="outline"
            disabled={loading}
            onPress={onCancel}
            style={{ marginTop: space.sm }}
          />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  footer: {
    backgroundColor: colors.white,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.md,
    ...shadow,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 15, fontWeight: "700" },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: 52,
    paddingHorizontal: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 12,
    outlineWidth: 0,
  },
  hint: { fontSize: 12, color: colors.muted, marginTop: 6 },
  fieldError: { fontSize: 13, color: "#a71d2a", marginTop: 6 },
  chip: {
    minHeight: 40,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.navy },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: space.xl,
    ...shadow,
  },
  message: {
    flexDirection: "row",
    gap: space.sm,
    borderRadius: radius.sm,
    padding: space.md,
    marginBottom: space.md,
  },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg,
    padding: space.xl,
  },
  emptyArch: {
    width: 76,
    height: 92,
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: colors.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.lg,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: space.lg,
    paddingVertical: 6,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(20,33,61,0.6)",
    justifyContent: "center",
    padding: space.xl,
  },
  dialog: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: space.xl,
  },
});
