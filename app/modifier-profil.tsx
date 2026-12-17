import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, SafeAreaView, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@clerk/clerk-expo';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radius } from '../src/config/theme';
import { useAuthContext } from '../src/context/AuthContext';
import { updateUserProfile } from '../src/services/authService';
import { useStableGetToken } from '../src/lib/useStableGetToken';

// Étape 2 de la feuille de route (ROADMAP.md) : le crayon de (tabs)/profil.tsx
// ne faisait rien. Prénom et téléphone sont les deux SEULS champs du modèle
// User que l'utilisateur saisit lui-même (role/clerkId/avatar n'ont pas leur
// place dans un formulaire de profil) -- voir updateUserProfile côté backend.
export default function ModifierProfilScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { userId: clerkId } = useAuth();
  const getToken = useStableGetToken();
  const { user: dbUser, updateUser } = useAuthContext();

  const [firstname, setFirstname] = useState(dbUser?.firstname ?? '');
  const [phone, setPhone] = useState(dbUser?.phone ?? '');
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setErrorMessage('');
    if (!firstname.trim()) {
      setErrorMessage(t('profile.editForm.firstnameRequired'));
      return;
    }
    if (!clerkId) {
      setErrorMessage(t('common.sessionExpired'));
      return;
    }

    setSaving(true);
    try {
      const token = await getToken();
      if (!token) {
        setErrorMessage(t('common.sessionExpired'));
        return;
      }
      const result = await updateUserProfile(clerkId, { firstname: firstname.trim(), phone: phone.trim() }, token);
      const updated = result?.user ?? result;
      // Mise à jour immédiate du contexte : le nom affiché partout (accueil,
      // profil, écrans agent) suit sans attendre un prochain rechargement.
      updateUser({ ...dbUser, firstname: updated?.firstname ?? firstname.trim(), phone: updated?.phone ?? phone.trim() });
      router.back();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t('profile.editForm.updateError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()}>
          <MaterialIcons name="close" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('profile.editForm.title')}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.field}>
          <Text style={styles.label}>{t('profile.editForm.firstname')}</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="person-outline" size={20} color="#9ca3af" />
            <TextInput
              style={styles.input}
              value={firstname}
              onChangeText={setFirstname}
              placeholder={t('profile.editForm.firstnamePlaceholder')}
              placeholderTextColor="#9ca3af"
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>{t('profile.editForm.phone')}</Text>
          <View style={styles.inputWrapper}>
            <MaterialIcons name="call" size={20} color="#9ca3af" />
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder={t('profile.editForm.phonePlaceholder')}
              placeholderTextColor="#9ca3af"
              keyboardType="phone-pad"
            />
          </View>
        </View>

        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

        <Pressable
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}>
          {saving ? <ActivityIndicator color={colors.white} /> : <Text style={styles.saveButtonText}>{t('profile.editForm.save')}</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  headerRow: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  content: { paddingHorizontal: 24, paddingTop: 10 },
  field: { marginTop: 18, gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: '#374151' },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 15,
  },
  input: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  errorText: { marginTop: 16, fontSize: 13, fontWeight: '700', color: colors.danger },
  saveButton: {
    marginTop: 28,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 17,
    alignItems: 'center',
  },
  saveButtonDisabled: { opacity: 0.7 },
  saveButtonText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
