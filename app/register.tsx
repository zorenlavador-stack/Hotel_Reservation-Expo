import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';
import { colors } from '../lib/theme';
import AuthShell from '../components/AuthShell';
import { FormInput, Message, PrimaryButton } from '../components/ui';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const busy = useRef(false); // blocks a second tap before the screen re-renders

  const onSubmit = async () => {
    if (busy.current) return;
    setError('');
    setFieldErrors({});

    const missing: Record<string, string[]> = {};
    if (!name.trim()) missing.name = ['Enter your full name.'];
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) missing.email = ['Enter a valid email address.'];
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}/.test(password))
      missing.password = ['Use 8+ characters with upper and lower case, a number and a symbol.'];
    if (Object.keys(missing).length) {
      setFieldErrors(missing);
      return;
    }

    if (password !== confirm) {
      setFieldErrors({ password: ['The password confirmation does not match.'] });
      return;
    }

    busy.current = true;
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        password,
        password_confirmation: confirm,
      });
      // success: the route guard moves you to the rooms screen
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message);
        if (e.status === 422 && e.errors) setFieldErrors(e.errors);
      } else {
        setError('Something went wrong.');
      }
      setSubmitting(false);
      busy.current = false;
    }
  };

  const err = (field: string) => fieldErrors[field]?.[0];

  return (
    <AuthShell title="Create your account" subtitle="Register to book rooms and services.">
      <Message text={Object.keys(fieldErrors).length === 0 ? error : ''} />
      <FormInput label="Full name" icon="person-outline" value={name} onChangeText={setName} maxLength={255} error={err('name')} />
      <FormInput
        label="Email" icon="mail-outline" value={email} onChangeText={setEmail} error={err('email')}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
      />
      <FormInput label="Phone (optional)" icon="call-outline" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={20} error={err('phone')} />
      <FormInput label="Address (optional)" icon="location-outline" value={address} onChangeText={setAddress} maxLength={255} error={err('address')} />
      <FormInput
        label="Password" icon="lock-closed-outline" secure value={password} onChangeText={setPassword}
        autoCapitalize="none" error={err('password')}
        hint="At least 8 characters with upper and lower case letters, a number and a symbol."
      />
      <FormInput
        label="Confirm password" icon="lock-closed-outline" secure value={confirm}
        onChangeText={setConfirm} onSubmitEditing={onSubmit} autoCapitalize="none"
      />
      <PrimaryButton label="Create Account" onPress={onSubmit} loading={submitting} />
      <Pressable onPress={() => router.replace('/login')} style={{ padding: 16, alignItems: 'center' }}>
        <Text style={{ fontSize: 14, color: colors.text }}>
          Already registered? <Text style={{ fontWeight: '700', color: colors.goldText }}>Log in</Text>
        </Text>
      </Pressable>
    </AuthShell>
  );
}
