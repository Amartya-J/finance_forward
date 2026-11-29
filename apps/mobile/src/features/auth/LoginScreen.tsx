import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "../../components/AppIcons";
import { cities } from "../../core/domain";

type Props = {
  es: boolean;
  mode: "login" | "signup";
  values: Record<string, string>;
  city: string;
  busy: boolean;
  configured: boolean;
  canRecover: boolean;
  demoEnabled: boolean;
  googleEnabled: boolean;
  error: string;
  notice: string;
  onMode: (mode: "login" | "signup") => void;
  onChange: (key: string, value: string) => void;
  onCity: (city: string) => void;
  onSubmit: () => Promise<void>;
  onRecover: () => void;
  onDemo: (role?: "mom" | "ambassador") => void;
  onGoogle: () => void;
  onLanguage: () => void;
  onWebsite: () => void;
  onDismiss: () => void;
  onPrivacy?: () => void;
  onSupport?: () => void;
};

const rememberedEmailKey = "finance-forward-remembered-email";
const pink = "#B9257C";

export default function LoginScreen(props: Props) {
  const { es, mode, values, busy, configured } = props;
  const { width, height } = useWindowDimensions();
  const wide = width >= 800;
  const t = (en: string, sp: string) => es ? sp : en;
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const [focused, setFocused] = useState("");
  const password = useRef<TextInput>(null);
  const editedEmail = useRef(false);
  const tileWidth = (width - 16) / 9;
  const tileHeight = tileWidth * 1.1;
  const patternRows = Math.max(5, Math.ceil((height - 16) / tileHeight));
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(rememberedEmailKey).then(email => {
      if (active && email && !editedEmail.current) {
        props.onChange("email", email);
        setRememberEmail(true);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const storeEmail = (remember: boolean) => {
    const email = (values.email || "").trim();
    if (remember && email.includes("@")) AsyncStorage.setItem(rememberedEmailKey, email).catch(() => {});
    else if (!remember) AsyncStorage.removeItem(rememberedEmailKey).catch(() => {});
  };
  const submit = () => {
    if (!busy && configured) {
      storeEmail(rememberEmail);
      void props.onSubmit();
    }
  };
  const field = (key: string, placeholder: string) => <TextInput
    key={key}
    accessibilityLabel={placeholder}
    placeholder={placeholder}
    placeholderTextColor="#6D7078"
    value={values[key] || ""}
    onChangeText={value => { if (key === "email") editedEmail.current = true; props.onChange(key, value); }}
    onFocus={() => setFocused(key)}
    onBlur={() => { setFocused(""); if (key === "email") storeEmail(rememberEmail); }}
    style={[st.input, focused === key && st.inputFocused]}
    autoCapitalize={key === "email" ? "none" : "words"}
    autoCorrect={false}
    autoComplete={key === "email" ? "email" : "name"}
    textContentType={key === "email" ? "emailAddress" : "name"}
    keyboardType={key === "email" ? "email-address" : "default"}
    returnKeyType="next"
    onSubmitEditing={() => password.current?.focus()}
    selectionColor={pink}
    editable={!busy}
  />;

  return <SafeAreaView style={[st.page, !wide && st.phonePage]} edges={["top", "bottom"]}>
    <StatusBar style="dark" />
    <KeyboardAvoidingView style={st.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[st.frame, !wide && { borderRadius: 0 }]}>
        <View style={st.formSide}>
          <View style={st.topbar}>
            <Pressable accessibilityRole="link" accessibilityLabel={t("Back to website", "Volver al sitio")} onPress={props.onWebsite} style={st.topLink}>
              <Ionicons name="arrow-back" size={17} color="#74727B" /><Text style={st.topLinkText}>{t("Website", "Sitio web")}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={es ? "English" : "Español"} onPress={props.onLanguage} style={st.topLink}><Text style={st.topLinkText}>{es ? "English" : "Español"}</Text></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[st.formArea, { paddingHorizontal: wide ? 42 : 24 }]} showsVerticalScrollIndicator={false}>
            <View style={st.form}>
              <View style={st.brandIcon}><Image source={require("../../../assets/finance-forward-logo.png")} accessibilityLabel="Finance Forward" style={st.logo} resizeMode="contain" /></View>
              <Text accessibilityRole="header" style={st.heading}>{mode === "login" ? t("Welcome back!", "¡Qué gusto verte!") : t("Create your account", "Crea tu cuenta")}</Text>
              <View style={st.signupLine}><Text style={st.subheading}>{mode === "login" ? t("Don’t have an account yet?", "¿Todavía no tienes cuenta?") : t("Already have an account?", "¿Ya tienes cuenta?")}</Text><Pressable accessibilityRole="button" disabled={busy} onPress={() => props.onMode(mode === "login" ? "signup" : "login")} style={st.inlineLink}><Text style={st.link}>{mode === "login" ? t("Sign up now", "Regístrate") : t("Log in", "Inicia sesión")}</Text></Pressable></View>
              {!!props.error && <View style={st.error}><Text accessibilityRole="alert" style={st.errorText}>{props.error}</Text><Pressable accessibilityRole="button" accessibilityLabel={t("Dismiss error", "Cerrar error")} onPress={props.onDismiss} style={st.dismiss}><Ionicons name="close" size={18} color="#9B3144" /></Pressable></View>}
              {!!props.notice && <Text accessibilityLiveRegion="polite" style={st.notice}>{props.notice}</Text>}
              <View style={st.fields}>
                {mode === "signup" && field("name", t("Your name", "Tu nombre"))}
                {field("email", t("Email address", "Correo electrónico"))}
                <View style={[st.passwordFrame, focused === "password" && st.inputFocused]}>
                  <TextInput
                    ref={password}
                    accessibilityLabel={t("Password", "Contraseña")}
                    placeholder={mode === "signup" ? t("Password (10+ characters)", "Contraseña (10+ caracteres)") : t("Password", "Contraseña")}
                    placeholderTextColor="#6D7078"
                    value={values.password || ""}
                    onChangeText={value => props.onChange("password", value)}
                    secureTextEntry={!showPassword}
                    onFocus={() => setFocused("password")}
                    onBlur={() => setFocused("")}
                    style={st.passwordInput}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    textContentType={mode === "signup" ? "newPassword" : "password"}
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="go"
                    onSubmitEditing={submit}
                    selectionColor={pink}
                    editable={!busy}
                  />
                  <Pressable accessibilityRole="button" accessibilityLabel={showPassword ? t("Hide password", "Ocultar contraseña") : t("Show password", "Mostrar contraseña")} onPress={() => setShowPassword(value => !value)} style={st.eye}><Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#777984" /></Pressable>
                </View>
              </View>
              {mode === "login" ? <View style={st.options}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: rememberEmail }} onPress={() => { setRememberEmail(value => !value); storeEmail(!rememberEmail); }} style={st.remember}><View style={[st.checkbox, rememberEmail && st.checkboxChecked]}>{rememberEmail && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}</View><Text style={st.optionText}>{t("Remember email", "Recordar correo")}</Text></Pressable>
                <Pressable accessibilityRole="button" accessibilityState={{ disabled: !props.canRecover || busy }} disabled={!props.canRecover || busy} onPress={props.onRecover} style={st.forgot}><Text style={[st.link, (!props.canRecover || busy) && st.unavailableLink]}>{t("Forgot password?", "¿Olvidaste tu contraseña?")}</Text></Pressable>
              </View> : <View style={st.signupDetails}>
                <Text style={st.detailLabel}>{t("Your city", "Tu ciudad")}</Text><View style={st.choices}>{cities.map(city => <Pressable key={city} accessibilityRole="button" accessibilityState={{ selected: props.city === city }} onPress={() => props.onCity(city)} style={[st.choice, props.city === city && st.selectedChoice]}><Text style={[st.choiceText, props.city === city && { color: pink }]}>{city}</Text></Pressable>)}</View>
                <Text style={st.detailLabel}>{t("Join as", "Unirme como")}</Text><View style={st.choices}>{(["mom", "ambassador"] as const).map(role => <Pressable key={role} accessibilityRole="button" accessibilityState={{ selected: (values.role || "mom") === role }} onPress={() => props.onChange("role", role)} style={[st.choice, (values.role || "mom") === role && st.selectedChoice]}><Text style={[st.choiceText, (values.role || "mom") === role && { color: pink }]}>{role === "mom" ? t("Participant", "Participante") : t("Ambassador", "Embajadora")}</Text></Pressable>)}</View>
                {values.role === "ambassador" && <Text style={st.detailHint}>{t("Ambassador access requires team approval.", "El acceso de embajadora requiere aprobación del equipo.")}</Text>}
              </View>}
              <Pressable accessibilityRole="button" accessibilityLabel={mode === "login" ? t("Log in", "Iniciar sesión") : t("Create account", "Crear cuenta")} accessibilityState={{ disabled: busy || !configured, busy }} disabled={busy || !configured} onPress={submit} style={({ pressed }) => [st.submit, mode === "signup" && { minWidth: 150 }, pressed && st.submitPressed, (busy || !configured) && st.submitDisabled]}>
                {busy ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={st.submitText}>{mode === "login" ? t("Log in", "Iniciar sesión") : t("Create account", "Crear cuenta")}</Text>}
              </Pressable>
              {(props.googleEnabled || props.demoEnabled) && <View style={st.divider}><View style={st.rule} /><Text style={st.or}>{t("OR", "O")}</Text><View style={st.rule} /></View>}
              {props.googleEnabled && <Pressable accessibilityRole="button" disabled={busy || !configured} onPress={props.onGoogle} style={st.secondaryLink}><Text style={st.link}>{t("Continue with Google", "Continuar con Google")}</Text></Pressable>}
              {props.demoEnabled && <>
                <Pressable accessibilityRole="button" disabled={busy} onPress={() => props.onDemo()} style={st.secondaryLink}><Text style={st.link}>{t("Explore the demo", "Explorar la demo")}</Text></Pressable>
                <Pressable accessibilityRole="button" disabled={busy} onPress={() => props.onDemo("ambassador")} style={st.ambassadorLink}><Text style={st.ambassadorText}>{t("Explore ambassador demo", "Explorar demo de embajadora")}</Text></Pressable>
              </>}
              {!configured && <Text style={st.previewNote}>{t("Account sign-in isn’t available in this preview.", "El acceso a cuentas no está disponible en esta vista previa.")}</Text>}
            </View>
          </ScrollView>
          <View style={st.footer}><Text style={st.footerBrand}>Finance Forward</Text><View style={st.footerLinks}>{props.onPrivacy && <Pressable accessibilityRole="link" onPress={props.onPrivacy}><Text style={st.footerLink}>{t("Privacy", "Privacidad")}</Text></Pressable>}{props.onSupport && <Pressable accessibilityRole="link" onPress={props.onSupport}><Text style={st.footerLink}>{t("Support", "Ayuda")}</Text></Pressable>}</View></View>
        </View>
        {wide && <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={st.patternPanel}><View style={st.pattern}>{Array.from({ length: patternRows * 3 }, (_, index) => <View key={index} style={[st.patternTile, { width: tileWidth, height: tileHeight }]}><View style={[st.cutout, { width: tileWidth * 2, height: tileHeight * 2, borderRadius: tileWidth, borderBottomRightRadius: tileWidth * 1.05, left: -tileWidth, top: -tileHeight }]} /></View>)}</View></View>}
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const font = Platform.OS === "web" ? '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' : undefined;
const st = StyleSheet.create({
  page: { flex: 1, padding: 8, backgroundColor: "#18151A" }, phonePage: { padding: 0, backgroundColor: "#FFFFFF" }, keyboard: { flex: 1 }, frame: { flex: 1, flexDirection: "row", borderRadius: 16, overflow: "hidden", backgroundColor: "#FFFFFF" },
  formSide: { flex: 2, backgroundColor: "#FFFFFF", minWidth: 0 }, topbar: { position: "absolute", top: 14, left: 22, right: 22, zIndex: 2, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, topLink: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 6 }, topLinkText: { fontFamily: font, color: "#74727B", fontSize: 12 },
  formArea: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingTop: 80, paddingBottom: 54 }, form: { width: 360, maxWidth: "100%", alignItems: "stretch" }, brandIcon: { width: 42, height: 42, borderRadius: 24, backgroundColor: "#FCF0F7", alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 29 }, logo: { width: 23, height: 29, borderRadius: 3 },
  heading: { fontFamily: font, color: "#191A1E", fontSize: 28, lineHeight: 35, letterSpacing: -0.9, fontWeight: "600", textAlign: "center", marginBottom: 5 }, signupLine: { flexDirection: "row", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: 4, marginBottom: 28 }, subheading: { fontFamily: font, color: "#5F6269", fontSize: 12, lineHeight: 20 }, inlineLink: { paddingVertical: 5 }, link: { fontFamily: font, color: pink, fontSize: 12, lineHeight: 19, fontWeight: "500" },
  fields: { gap: 18 }, input: { fontFamily: font, minHeight: 49, height: 49, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: "#9698A4", backgroundColor: "#FFFFFF", color: "#25262D", fontSize: 14, outlineStyle: "none" } as any, inputFocused: { borderColor: pink, borderWidth: 1.5 }, passwordFrame: { flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, borderColor: "#9698A4", minHeight: 49, height: 49, overflow: "hidden" }, passwordInput: { fontFamily: font, flex: 1, height: "100%", paddingHorizontal: 14, color: "#25262D", fontSize: 14, outlineStyle: "none" } as any, eye: { width: 48, minHeight: 47, alignItems: "center", justifyContent: "center" },
  options: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 9, marginBottom: 24 }, remember: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 2 }, checkbox: { width: 16, height: 16, borderWidth: 1.5, borderColor: "#858995", borderRadius: 4, justifyContent: "center", alignItems: "center" }, checkboxChecked: { backgroundColor: pink, borderColor: pink }, optionText: { fontFamily: font, color: "#63666F", fontSize: 13 }, forgot: { minHeight: 44, justifyContent: "center" }, unavailableLink: { color: "#96929B" },
  submit: { alignSelf: "center", minWidth: 100, minHeight: 41, paddingHorizontal: 26, paddingVertical: 11, backgroundColor: pink, borderRadius: 24, alignItems: "center", justifyContent: "center" }, submitPressed: { backgroundColor: "#981C62" }, submitDisabled: { opacity: 0.52 }, submitText: { fontFamily: font, fontSize: 13, lineHeight: 19, color: "#FFFFFF", fontWeight: "500" }, divider: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: 20, marginTop: 20, marginBottom: 8, width: 164 }, rule: { flex: 1, height: 1, backgroundColor: "#DCDDE1" }, or: { fontFamily: font, color: "#888D98", fontSize: 10, fontWeight: "600" }, secondaryLink: { minHeight: 43, justifyContent: "center", alignItems: "center" }, ambassadorLink: { minHeight: 33, alignItems: "center", justifyContent: "center" }, ambassadorText: { fontFamily: font, fontSize: 11, color: "#8B8690" }, previewNote: { fontFamily: font, color: "#98939D", fontSize: 11, lineHeight: 18, textAlign: "center", marginTop: 9 },
  error: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, backgroundColor: "#FFF3F5", borderRadius: 8, marginBottom: 18 }, errorText: { fontFamily: font, flex: 1, fontSize: 13, lineHeight: 20, color: "#9B3144" }, dismiss: { width: 30, height: 30, alignItems: "center", justifyContent: "center" }, notice: { fontFamily: font, color: "#715266", fontSize: 13, lineHeight: 21, marginBottom: 18 }, signupDetails: { gap: 10, marginTop: 20, marginBottom: 26 }, detailLabel: { fontFamily: font, fontSize: 12, color: "#65616B" }, choices: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, choice: { borderWidth: 1, borderColor: "#DEDAE0", borderRadius: 7, paddingHorizontal: 12, minHeight: 35, justifyContent: "center", backgroundColor: "#FFFFFF" }, selectedChoice: { borderColor: pink, backgroundColor: "#FCF2F8" }, choiceText: { fontFamily: font, color: "#77717C", fontSize: 12 }, detailHint: { fontFamily: font, color: "#98909B", fontSize: 11, lineHeight: 18 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 28, paddingTop: 8, paddingBottom: 18, gap: 15 }, footerBrand: { fontFamily: font, color: "#ABA4AF", fontSize: 11 }, footerLinks: { flexDirection: "row", gap: 15 }, footerLink: { fontFamily: font, color: "#8F8998", fontSize: 11 }, patternPanel: { flex: 1, backgroundColor: "#38142C", overflow: "hidden" }, pattern: { flexDirection: "row", flexWrap: "wrap", alignContent: "flex-start", position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }, patternTile: { backgroundColor: "#C6358D", overflow: "hidden" }, cutout: { position: "absolute", backgroundColor: "#38142C" },
});
