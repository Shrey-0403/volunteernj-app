import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useTheme, Surface, RadioButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { SignUpCredentials } from '../types/auth';

interface SignUpScreenProps {
  navigation: any;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const [credentials, setCredentials] = useState<SignUpCredentials>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    userType: 'student',
    phone: '',
    school: '',
    organization: '',
    location: '',
  });
  const [errors, setErrors] = useState<Partial<SignUpCredentials>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<SignUpCredentials> = {};

    if (!credentials.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!credentials.password) {
      newErrors.password = 'Password is required';
    } else if (credentials.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!credentials.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (credentials.password !== credentials.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!credentials.firstName) {
      newErrors.firstName = 'First name is required';
    }

    if (!credentials.lastName) {
      newErrors.lastName = 'Last name is required';
    }

    if (credentials.userType === 'student' && !credentials.school) {
      newErrors.school = 'School name is required for students';
    }

    if (credentials.userType === 'organization' && !credentials.organization) {
      newErrors.organization = 'Organization name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Import AuthService dynamically to avoid import errors
      const { AuthService } = await import('../utils/authService');
      
      const user = await AuthService.signUp(credentials);
      console.log('Sign up successful:', user);
      // Sign the user out so they can log in manually
      await AuthService.signOut();
      Alert.alert('Success', 'Account created successfully! Please log in.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Sign up failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.colors.primary }]}>
              Create Account
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.onSurfaceDisabled }]}>
              Join the volunteering community in New Jersey
            </Text>
          </View>

          <Surface style={[styles.formContainer, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.userTypeContainer}>
              <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                I am a:
              </Text>
              <RadioButton.Group
                onValueChange={(value) => setCredentials({ ...credentials, userType: value as 'student' | 'organization' })}
                value={credentials.userType}
              >
                <View style={styles.radioContainer}>
                  <RadioButton.Item
                    label="Student"
                    value="student"
                    color={theme.colors.primary}
                    labelStyle={[styles.radioLabel, { color: theme.colors.onSurface }]}
                  />
                  <RadioButton.Item
                    label="Organization"
                    value="organization"
                    color={theme.colors.primary}
                    labelStyle={[styles.radioLabel, { color: theme.colors.onSurface }]}
                  />
                </View>
              </RadioButton.Group>
            </View>

            <View style={styles.nameRow}>
              <View style={styles.halfWidth}>
                <CustomInput
                  label="First Name"
                  value={credentials.firstName}
                  onChangeText={(text) => setCredentials({ ...credentials, firstName: text })}
                  placeholder="Enter first name"
                  autoCapitalize="words"
                  error={errors.firstName}
                  required
                />
              </View>
              <View style={styles.halfWidth}>
                <CustomInput
                  label="Last Name"
                  value={credentials.lastName}
                  onChangeText={(text) => setCredentials({ ...credentials, lastName: text })}
                  placeholder="Enter last name"
                  autoCapitalize="words"
                  error={errors.lastName}
                  required
                />
              </View>
            </View>

            <CustomInput
              label="Email"
              value={credentials.email}
              onChangeText={(text) => setCredentials({ ...credentials, email: text })}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
              required
            />

            <CustomInput
              label="Phone (Optional)"
              value={credentials.phone || ''}
              onChangeText={(text) => setCredentials({ ...credentials, phone: text })}
              placeholder="Enter phone number"
              keyboardType="phone-pad"
            />

            {credentials.userType === 'student' ? (
                          <CustomInput
              label="School"
              value={credentials.school || ''}
              onChangeText={(text) => setCredentials({ ...credentials, school: text })}
              placeholder="Enter your school name"
              autoCapitalize="words"
              error={errors.school}
              required
            />
            ) : (
              <CustomInput
                label="Organization"
                value={credentials.organization || ''}
                onChangeText={(text) => setCredentials({ ...credentials, organization: text })}
                placeholder="Enter organization name"
                autoCapitalize="words"
                error={errors.organization}
                required
              />
            )}

            <CustomInput
              label="Location (Optional)"
              value={credentials.location || ''}
              onChangeText={(text) => setCredentials({ ...credentials, location: text })}
              placeholder="City, NJ"
              autoCapitalize="words"
            />

            <CustomInput
              label="Password"
              value={credentials.password}
              onChangeText={(text) => setCredentials({ ...credentials, password: text })}
              placeholder="Create a password"
              secureTextEntry
              error={errors.password}
              required
            />

            <CustomInput
              label="Confirm Password"
              value={credentials.confirmPassword}
              onChangeText={(text) => setCredentials({ ...credentials, confirmPassword: text })}
              placeholder="Confirm your password"
              secureTextEntry
              error={errors.confirmPassword}
              required
            />

            <CustomButton
              title={isLoading ? 'Creating Account...' : 'Create Account'}
              onPress={handleSignUp}
              disabled={isLoading}
              style={styles.signUpButton}
            />

            <View style={styles.divider}>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
              <Text style={[styles.dividerText, { color: theme.colors.onSurfaceDisabled }]}>
                or
              </Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]} />
            </View>

            <CustomButton
              title="Back to Sign In"
              onPress={handleBackToLogin}
              variant="outline"
              style={styles.backButton}
            />
          </Surface>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.colors.onSurfaceDisabled }]}>
              By creating an account, you agree to our Terms of Service and Privacy Policy
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  formContainer: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  userTypeContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  radioContainer: {
    marginLeft: -8,
  },
  radioLabel: {
    fontSize: 16,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  signUpButton: {
    marginTop: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
  },
  backButton: {
    marginTop: 0,
  },
  footer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default SignUpScreen; 