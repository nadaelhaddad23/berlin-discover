import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar } from 'react-native';
import { useAuth } from '@/hooks/use-auth';

const BG = '#0C0C0C';
const SURFACE = '#161616';
const ACCENT = '#C8F05A';
const TXT = '#F0F0F0';
const MUTED = '#555';
const BORDER = '#2A2A2A';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) { setError('Please fill in all fields.'); return; }
    setLoading(true); setError(null); setSuccess(null);
    if (mode === 'login') {
      const err = await signIn(email.trim(), password);
      if (err) setError(err);
    } else {
      const err = await signUp(email.trim(), password);
      if (err) { setError(err); } else { setSuccess('Check your email to confirm your account, then sign in.'); setMode('login'); }
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={s.logoSection}>
            <Text style={s.logoMark}>☕</Text>
            <Text style={s.logo}>Roami</Text>
            <Text style={s.tagline}>Find your perfect café</Text>
          </View>

          <View style={s.card}>
            <Text style={s.title}>{mode === 'login' ? 'Welcome back' : 'Create account'}</Text>
            <Text style={s.subtitle}>{mode === 'login' ? 'Sign in to access your saved cafés' : 'Join to save your favorite spots'}</Text>

            {error && <View style={s.errBox}><Text style={s.errTxt}>{error}</Text></View>}
            {success && <View style={s.successBox}><Text style={s.successTxt}>{success}</Text></View>}

            <Text style={s.label}>Email</Text>
            <TextInput style={s.input} placeholder="your@email.com" placeholderTextColor={MUTED} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

            <Text style={s.label}>Password</Text>
            <TextInput style={s.input} placeholder="••••••••" placeholderTextColor={MUTED} value={password} onChangeText={setPassword} secureTextEntry />

            <Pressable style={s.btn} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#000" size="small" /> : <Text style={s.btnTxt}>{mode === 'login' ? 'Sign in' : 'Create account'}</Text>}
            </Pressable>

            <Pressable style={s.switchBtn} onPress={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); setSuccess(null); }}>
              <Text style={s.switchTxt}>
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <Text style={s.switchAccent}>{mode === 'login' ? 'Sign up' : 'Sign in'}</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoSection: { alignItems: 'center', marginBottom: 40 },
  logoMark: { fontSize: 44, marginBottom: 10 },
  logo: { fontSize: 44, fontWeight: '800', color: TXT, letterSpacing: -2 },
  tagline: { fontSize: 14, color: MUTED, marginTop: 6 },
  card: { backgroundColor: SURFACE, borderRadius: 24, padding: 28, borderWidth: 1, borderColor: BORDER },
  title: { fontSize: 22, fontWeight: '800', color: TXT, letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 13, color: MUTED, marginBottom: 24, lineHeight: 18 },
  label: { fontSize: 11, fontWeight: '700', color: MUTED, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: 16 },
  input: { backgroundColor: '#0C0C0C', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: TXT, borderWidth: 1, borderColor: BORDER },
  btn: { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  btnTxt: { color: '#000', fontSize: 15, fontWeight: '800' },
  switchBtn: { marginTop: 20, alignItems: 'center' },
  switchTxt: { color: MUTED, fontSize: 13 },
  switchAccent: { color: ACCENT, fontWeight: '700' },
  errBox: { backgroundColor: '#1A0808', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#3A1010' },
  errTxt: { color: '#EF4444', fontSize: 12, lineHeight: 18 },
  successBox: { backgroundColor: '#0A1A0A', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#1A3A1A' },
  successTxt: { color: ACCENT, fontSize: 12, lineHeight: 18 },
});
