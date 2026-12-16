import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import { Pressable, Text } from "react-native";
import { colors } from "../lib/theme";
import AuthShell from "../components/AuthShell";
import { FormInput, Message, PrimaryButton } from "../components/ui";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false); // blocks a second tap before the screen even re-renders

  const onSubmit = async () => {
    if (busy.current) return;
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    busy.current = true;
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      // success: the route guard moves you to the home screen
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Something went wrong.");
      setSubmitting(false);
      busy.current = false;
    }
  };

  return (
    <AuthShell title="Welcome to Grand Stay" subtitle="Log in to manage your reservations.">
      <Message text={error} />
      <FormInput
        label="Email" icon="mail-outline" value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"
      />
      <FormInput
        label="Password" icon="lock-closed-outline" secure value={password}
        onChangeText={setPassword} onSubmitEditing={onSubmit} autoCapitalize="none"
      />
      <PrimaryButton label="Log In" onPress={onSubmit} loading={submitting} />
      <Pressable onPress={() => router.replace("/register")} style={{ padding: 16, alignItems: "center" }}>
        <Text style={{ fontSize: 14, color: colors.text }}>
          No account yet? <Text style={{ fontWeight: "700", color: colors.goldText }}>Register</Text>
        </Text>
      </Pressable>
    </AuthShell>
  );
}
