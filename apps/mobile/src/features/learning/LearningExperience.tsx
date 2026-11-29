import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from "../../core/appearance";
import Ionicons from "../../components/AppIcons";
import type { Row } from "../../core/domain";
import { Button, colors, Progress } from "../../components/ui";

const pink = "#C6358D", deep = "#98256B", gold = "#C9A34D";
import { learningJourney, learningMetrics, learningWeek, localLearningDay as dayKey, readLearningActivity, type LearningActivity as Activity } from "./learningProgress";
import { learningLayout } from "./learningLayout";
export function useLearningActivity(userId: string | undefined, demo: boolean) {
  const [activity, setActivity] = useState<Activity>({});
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(timer); }, []);
  const key = `finance-forward-learning-v1:${demo ? "demo" : "live"}:${userId || "guest"}`;
  useEffect(() => {
    let active = true;
    setActivity({});
    AsyncStorage.getItem(key).then(raw => {
      if (active) setActivity(readLearningActivity(raw));
    }).catch(() => {});
    return () => { active = false; };
  }, [key]);
  async function record(id: string, xp: number) {
    const previous = readLearningActivity(await AsyncStorage.getItem(key));
    const dailyId = `${id}:${dayKey()}`;
    if (previous[dailyId]) return;
    const next = { ...previous, [dailyId]: { day: dayKey(), xp } };
    await AsyncStorage.setItem(key, JSON.stringify(next));
    setActivity(next);
  }
  return { record, ...learningMetrics(activity, now), week: learningWeek(activity, now) };
}

export function LearningHeader({ es, xp, streak, onQuests, onProfile, onLanguage }: {
  es: boolean; xp: number; streak: number; onQuests: () => void; onProfile: () => void; onLanguage: () => void;
}) {
  const { width } = useWindowDimensions();
  const { desktop, scale } = learningLayout(width);
  return <View style={[st.header, desktop && { minHeight: 62 * scale, marginBottom: 6 * scale }]}>
    {width < 1100 && <Image source={require("../../../assets/finance-forward-logo.png")} accessibilityLabel="Finance Forward" style={st.logo} resizeMode="contain" />}
    <Pressable accessibilityRole="button" accessibilityLabel={es ? "Cambiar a inglés" : "Switch to Spanish"} onPress={onLanguage} style={st.metric}>
      <Ionicons name="globe-outline" size={25 * scale} color={pink} /><Text style={[st.metricText, { fontSize: 17 * scale }]}>{es ? "ES" : "EN"}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${streak} ${es ? "días de racha" : "day streak"}`} onPress={onQuests} style={st.metric}>
      <Ionicons name="flame" size={27 * scale} color={gold} /><Text style={[st.metricText, { color: gold, fontSize: 17 * scale }]}>{streak}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${xp} XP`} onPress={onQuests} style={st.metric}>
      <Ionicons name="diamond" size={26 * scale} color={pink} /><Text style={[st.metricText, { fontSize: 17 * scale }]}>{xp}</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={es ? "Abrir perfil" : "Open profile"} onPress={onProfile} style={st.metric}>
      <Ionicons name="person-circle" size={32 * scale} color={pink} />
    </Pressable>
  </View>;
}

export function DailyQuests({ es, todayXP, streak, completed, compact = false, week, onLearn }: {
  es: boolean; todayXP: number; streak: number; completed: number; compact?: boolean; week?: ReturnType<typeof learningWeek>; onLearn: () => void;
}) {
  const t = (en: string, sp: string) => es ? sp : en;
  const quests = [
    { icon: "flash", title: t("Earn 20 XP", "Gana 20 XP"), current: Math.min(todayXP, 20), goal: 20 },
    { icon: "flame", title: t("Keep your streak going", "Mantén tu racha"), current: todayXP > 0 ? 1 : 0, goal: 1 },
  ];
  return <View style={[st.questPanel, !compact && { maxWidth: 720, width: "100%", alignSelf: "center" }]}>
    <View style={st.panelHeading}><Text accessibilityRole="header" style={st.panelTitle}>{t("Daily quests", "Misiones diarias")}</Text>{compact ? <Pressable accessibilityRole="button" onPress={onLearn} style={{ minHeight: 40, justifyContent: "center" }}><Text style={st.linkText}>{t("VIEW ALL", "VER TODAS")}</Text></Pressable> : <Ionicons name="gift" size={28} color={gold} />}</View>
    {!compact && <Text style={st.copy}>{t("A little practice. A little more confidence.", "Un poco de práctica. Un poco más de confianza.")}</Text>}
    {quests.map(quest => <View key={quest.icon} style={st.questRow}>
      <View style={st.questIcon}><Ionicons name={quest.icon as any} size={28} color={gold} /></View>
      <View style={{ flex: 1, gap: 10 }}><Text style={st.questTitle}>{quest.title}</Text><Progress value={quest.current / quest.goal} /><Text style={st.small}>{quest.current} / {quest.goal}</Text></View>
      {quest.current === quest.goal && <Ionicons name="checkmark-circle" size={24} color={pink} />}
    </View>)}
    {!compact && <>
      {week ? <StreakCard {...{ es, todayXP, streak, week }} /> : <View style={st.streakPanel}><Ionicons name="flame" size={48} color={gold} /><Text style={st.bigNumber}>{streak} {t("day streak", "días de racha")}</Text></View>}
      <Text style={st.questTitle}>{completed} {t("lessons completed", "lecciones completadas")}</Text>
      <Button label={t("CONTINUE LEARNING", "SEGUIR APRENDIENDO")} onPress={onLearn} />
      <Text style={st.small}>{t("Streaks and daily XP are saved on this device.", "Las rachas y los XP diarios se guardan en este dispositivo.")}</Text>
    </>}
  </View>;
}

type StreakDay = ReturnType<typeof learningWeek>[number];
export function StreakCard({ es, streak, todayXP, week, onLearn }: { es: boolean; streak: number; todayXP: number; week: StreakDay[]; onLearn?: () => void }) {
  const t = (en: string, sp: string) => es ? sp : en;
  return <View style={st.questPanel}>
    <View style={st.panelHeading}><Text accessibilityRole="header" style={st.panelTitle}>{t("Your streak", "Tu racha")}</Text><Ionicons name="flame" size={30} color={gold} /></View>
    <Text style={st.streakCount}>{streak} <Text style={st.streakCountLabel}>{streak === 1 ? t("day", "día") : t("days", "días")}</Text></Text>
    <View style={st.weekRow}>{week.map(day => <View key={day.day} style={st.weekDay}>
      <Text style={[st.weekLabel, day.today && { color: pink }]}>{new Date(day.day + "T12:00:00").toLocaleDateString(es ? "es-US" : "en-US", { weekday: "narrow" })}</Text>
      <View accessible accessibilityLabel={new Date(day.day + "T12:00:00").toLocaleDateString(es ? "es-US" : "en-US", { weekday: "long", month: "short", day: "numeric" }) + ": " + (day.complete ? t("practiced", "práctica completada") : t("no practice yet", "sin práctica"))} style={[st.weekCircle, day.today && st.weekToday, day.complete && st.weekComplete]}>{day.complete ? <Ionicons name="checkmark" size={19} color="#FFFFFF" /> : <Text style={st.weekDot}>·</Text>}</View>
    </View>)}</View>
    <Text style={st.copy}>{todayXP > 0 ? t("You made time to learn today. Nice work!", "Hoy hiciste tiempo para aprender. ¡Muy bien!") : t("Complete a lesson or review today to keep your streak going.", "Completa una lección o repaso hoy para mantener tu racha.")}</Text>
    {onLearn && <Button secondary label={t("CONTINUE LEARNING", "SEGUIR APRENDIENDO")} onPress={onLearn} />}
  </View>;
}

export function LearningPath({ courses, progress, es, todayXP, streak, week, header, onOpen, onLibrary, onPractice, onQuests }: {
  courses: Row[]; progress: Row[]; es: boolean; todayXP: number; streak: number; week: StreakDay[]; header: React.ReactNode;
  onOpen: (course: Row, step: number) => void; onLibrary: () => void; onPractice: () => void; onQuests: () => void;
}) {
  const { width } = useWindowDimensions();
  const { desktop, scale } = learningLayout(width);
  const t = (en: string, sp: string) => es ? sp : en;
  const text = (row: Row, field: string) => es ? row[field + "_es"] || row[field] : row[field];
  const [preview, setPreview] = useState<string | null>(null);
  const units = learningJourney(courses, progress);
  const currentUnit = units.find(unit => unit.current);
  const completed = units.reduce((sum, unit) => sum + unit.completed, 0);
  const total = units.reduce((sum, unit) => sum + unit.count + 1, 0);
  const finished = completed + units.filter(unit => unit.complete).length;
  const continueLearning = () => {
    const course = courses.find(item => item.id === currentUnit?.courseId);
    if (course && currentUnit) onOpen(course, currentUnit.next);
    else onLibrary();
  };
  return <View style={[st.pathLayout, { gap: desktop ? 36 * scale : 0 }]}>
    <View style={[st.pathColumn, desktop && { paddingTop: 28 * scale }]}>
      {!courses.length && <View style={st.questPanel}><Text style={st.panelTitle}>{t("Your path is getting ready", "Tu camino se está preparando")}</Text><Button label={t("EXPLORE THE LIBRARY", "EXPLORAR BIBLIOTECA")} onPress={onLibrary} /></View>}
      {courses.map((course, courseIndex) => {
        const unit = units[courseIndex];
        const saved = progress.find(item => item.course_id === course.id);
        const lessons = course.lessons || [];
        const positions = [0, -48, -76, -48, 0, 48, 76, 48].map(offset => offset * scale * (width < 380 ? 0.5 : 1));
        return <View key={course.id}>
          {courseIndex > 0 && <View style={st.unitDivider}><View style={st.dividerLine} /><Text style={st.dividerTitle}>{text(course, "title")}</Text><View style={st.dividerLine} /></View>}
          {(courseIndex === 0 || unit.current) && <View style={[st.unitBanner, { minHeight: 96 * scale, padding: 20 * scale, gap: 16 * scale }]}>
            <View style={{ flex: 1, gap: 10 * scale }}><View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}><Ionicons name="arrow-back" size={21 * scale} color="#F9B8DE" /><Text style={[st.unitKicker, { fontSize: 14 * scale }]}>{t("SECTION 1, UNIT", "SECCIÓN 1, UNIDAD")} {courseIndex + 1}</Text></View><Text accessibilityRole="header" style={[st.unitTitle, { fontSize: 23 * scale, lineHeight: 29 * scale }]}>{text(course, "title")}</Text></View>
            <Pressable accessibilityRole="button" accessibilityLabel={t("Open guidebook", "Abrir guía")} onPress={onLibrary} style={[st.guideButton, { minWidth: desktop ? 156 * scale : 49, height: 50 * scale, gap: 10, paddingHorizontal: desktop ? 14 * scale : 0 }]}><Ionicons name="book" size={27 * scale} color="#FFFFFF" />{desktop && <Text style={[st.guideButtonText, { fontSize: 14 * scale }]}>{t("GUIDEBOOK", "GUÍA")}</Text>}</Pressable>
          </View>}
          <View style={[st.pathNodes, { paddingTop: 28 * scale, gap: 12 * scale }]}>
            {[...lessons, { title: t("Unit review", "Repaso de unidad") }].map((lesson: Row, index: number) => {
              const isReview = index === lessons.length;
              const done = isReview ? unit.complete : unit.complete || saved?.completed_lessons?.includes(index);
              const current = unit.current && index === unit.next;
              const future = !done && !current;
              const id = course.id + ":" + index;
              const show = preview === id;
              return <React.Fragment key={index}>
                {index === Math.min(3, lessons.length) && index > 0 && <Pressable accessibilityRole="button" accessibilityLabel={t("Try a money challenge", "Prueba un reto financiero")} onPress={onPractice} style={[st.chest, { transform: [{ translateX: -48 * scale }], minHeight: 100 * scale }]}><View style={[st.rewardChest, { width: 78 * scale, height: 68 * scale }]}><Ionicons name="gift" size={48 * scale} color={gold} /></View></Pressable>}
                <View style={[st.nodeRow, { minHeight: 92 * scale, transform: [{ translateX: positions[index % positions.length] }] }]}>
                  {current && <View style={st.startBubble}><Text style={st.startText}>{t("CONTINUE", "CONTINUAR")}</Text><View style={st.bubbleTip} /></View>}
                  <Pressable accessibilityRole="button" accessibilityLabel={`${done ? t("Review", "Repasar") : t("Start", "Empezar")}: ${text(lesson, "title")}`} accessibilityState={{ expanded: show }} onPress={() => setPreview(show ? null : id)} style={({ pressed }) => [st.nodeRing, current && st.currentRing, pressed && { transform: [{ translateY: 4 }] }]}>
                    <View style={[st.node, { width: 78 * scale, height: 68 * scale, borderRadius: 48 * scale, borderBottomWidth: 7 * scale }, done && st.nodeDone, future && st.nodeFuture, isReview && !future && st.nodeReview]}><View pointerEvents="none" style={st.nodeSheen} /><Ionicons name={(done ? "checkmark" : isReview ? "trophy" : future ? "lock-closed" : "star") as any} size={36 * scale} color={future ? "#A99AA5" : "#FFFFFF"} /></View>
                  </Pressable>
                  {show && <View style={[st.nodePopup, { transform: [{ translateX: -positions[index % positions.length] * 0.55 }] }]}><Text style={st.questTitle}>{text(lesson, "title")}</Text><Text style={st.copy}>{done ? t("A quick refresher is always a good idea.", "Un repaso siempre ayuda.") : future ? t("This lesson is ahead on your path. You can still explore it now.", "Esta lección está más adelante. También puedes explorarla ahora.") : isReview ? t("Check what you learned and finish the unit.", "Comprueba lo aprendido y termina la unidad.") : t("One small step toward money confidence.", "Un paso hacia la confianza financiera.")}</Text><Button label={done ? t("REVIEW", "REPASAR") : t("LET’S GO", "EMPEZAR")} onPress={() => onOpen(course, index)} /></View>}
                  {index === 1 && desktop && <View pointerEvents="none" style={[st.pathBrand, { left: 190 * scale, top: 0 }]}><View style={[st.pathLogoTile, { width: 78 * scale, height: 98 * scale }]}><Image source={require("../../../assets/finance-forward-logo.png")} style={{ width: 62 * scale, height: 78 * scale, borderRadius: 10 }} resizeMode="contain" /></View></View>}
                </View>
              </React.Fragment>;
            })}
          </View>
        </View>;
      })}
      <View style={st.pathEnd}><Ionicons name="ribbon-outline" size={35} color={pink} /><Text style={st.panelTitle}>{t("Keep moving forward.", "Sigue avanzando.")}</Text><Button secondary label={t("EXPLORE THE LIBRARY", "EXPLORAR BIBLIOTECA")} onPress={onLibrary} /></View>
      {!desktop && <StreakCard {...{ es, streak, todayXP, week }} onLearn={continueLearning} />}
    </View>
    {desktop && <View style={[st.rightRail, { gap: 18 * scale }]}>
      {header}
      <View style={[st.questPanel, { padding: 22 * scale, gap: 18 * scale }]}><View style={st.panelHeading}><View style={st.freePill}><Text style={st.freePillText}>{t("ALWAYS FREE", "SIEMPRE GRATIS")}</Text></View><Ionicons name="trending-up" size={45 * scale} color={gold} /></View><Text style={[st.panelTitle, { fontSize: 23 * scale, lineHeight: 30 * scale }]}>{t("Grow your money confidence", "Crece tu confianza financiera")}</Text><Text style={[st.copy, { fontSize: 17 * scale, lineHeight: 27 * scale }]}>{t("Small lessons. Real-life skills. Your next step is ready when you are.", "Lecciones breves. Habilidades reales. Tu siguiente paso te espera.")}</Text><Button label={t("CONTINUE LEARNING", "SEGUIR APRENDIENDO")} onPress={continueLearning} /></View>
      <View style={[st.questPanel, { padding: 22 * scale, gap: 18 * scale }]}><Text style={st.lessonEyebrow}>{t("YOUR PROGRESS", "TU PROGRESO")}</Text><View style={st.panelHeading}><View style={{ flex: 1, gap: 12 }}><Text style={[st.panelTitle, { fontSize: 23 * scale }]}>{units.filter(unit => unit.complete).length} / {courses.length} {t("units", "unidades")}</Text><Text style={[st.copy, { fontSize: 16 * scale, lineHeight: 25 * scale }]}>{completed} {t("lessons completed. Every step counts.", "lecciones completadas. Cada paso cuenta.")}</Text></View><View style={[st.progressMedal, { width: 72 * scale, height: 88 * scale }]}><Ionicons name="ribbon" size={49 * scale} color={gold} /></View></View><Progress value={total ? finished / total : 0} /><Button secondary label={t("VIEW YOUR PROGRESS", "VER TU PROGRESO")} onPress={onQuests} /></View>
      <DailyQuests {...{ es, todayXP, streak, completed }} compact onLearn={onQuests} />
      <StreakCard {...{ es, streak, todayXP, week }} />
      <Text style={st.railFooter}>FINANCE FORWARD · {t("LEARN AT YOUR PACE", "APRENDE A TU RITMO")}</Text>
    </View>}
  </View>;
}

export function LessonPlayer({ course, es, step, setStep, initialAnswers, busy, alreadyComplete, onLesson, onFinish, onExit, onDraft }: {
  course: Row; es: boolean; step: number; setStep: (step: number) => void; initialAnswers: number[]; busy: boolean; alreadyComplete: boolean;
  onLesson: (step: number) => Promise<void>; onFinish: (answers: number[]) => Promise<boolean>; onExit: () => void; onDraft: (answers: number[]) => void;
}) {
  const t = (en: string, sp: string) => es ? sp : en;
  const text = (row: Row, field: string) => es ? row[field + "_es"] || row[field] : row[field];
  const [answers, setAnswers] = useState(initialAnswers);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [won, setWon] = useState(false);
  const [wasComplete] = useState(alreadyComplete);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const lessons = course.lessons || [], quiz = course.quiz || [], lesson = lessons[step], question = quiz[questionIndex];
  const correct = question && answers[questionIndex] === (question.answerIndex ?? question.correct);
  async function act(fn: () => Promise<void>) {
    if (submitting || busy) return;
    setSubmitting(true); setError("");
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); } finally { setSubmitting(false); }
  }
  return <View style={st.lessonShell}>
    <View style={st.lessonTop}><Pressable accessibilityRole="button" accessibilityLabel={t("Exit lesson", "Salir de la lección")} disabled={submitting || busy} onPress={onExit} style={st.close}><Ionicons name="close" size={28} color={colors.muted} /></Pressable><View style={{ flex: 1 }}><Progress value={won ? 1 : (Math.min(step, lessons.length) + (lesson ? 0 : questionIndex)) / Math.max(1, lessons.length + quiz.length)} /></View><Ionicons name="heart" size={26} color={pink} /></View>
    {won ? <View style={st.lessonContent}><View style={st.successBadge}><Ionicons name="trophy" size={70} color={gold} /></View><Text accessibilityRole="header" style={st.lessonTitle}>{t("Unit complete!", "¡Unidad completada!")}</Text><Text style={st.copy}>{t("You did it! Course complete.", "¡Lo lograste! Curso completado.")}</Text><View style={st.reward}><Ionicons name="diamond" size={26} color={pink} /><Text style={st.rewardText}>{wasComplete ? t("Great review", "Buen repaso") : t("20 bonus XP", "20 XP extra")}</Text></View><Button label={t("BACK TO PATH", "VOLVER AL CAMINO")} onPress={onExit} /></View> : <>
      <View style={st.lessonContent}><Text style={st.lessonEyebrow}>{text(course, "title")}</Text><Text accessibilityRole="header" style={st.lessonTitle}>{lesson ? text(lesson, "title") : question ? t("Check your understanding", "Comprueba lo aprendido") : t("Ready for your next step?", "¿Lista para el siguiente paso?")}</Text>
        {lesson ? <><View style={st.lessonIllustration}><Ionicons name="wallet-outline" size={64} color={pink} /><View style={st.coin}><Ionicons name="trending-up-outline" size={30} color={gold} /></View></View><View style={st.readingBubble}><Text style={st.readingText}>{text(lesson, "body")}</Text></View><Text style={st.small}>{t("Read it. Think of your own everyday example.", "Lee y piensa en un ejemplo de tu vida diaria.")}</Text></> : question ? <><Text style={st.question}>{text(question, "question")}</Text><View style={{ gap: 12 }}>{(es ? question.options_es || question.options : question.options).map((option: string, index: number) => <Pressable key={index} accessibilityRole="radio" accessibilityState={{ checked: answers[questionIndex] === index, disabled: checked }} disabled={checked} onPress={() => { const next = [...answers]; next[questionIndex] = index; setAnswers(next); onDraft(next); }} style={({ pressed }) => [st.answer, answers[questionIndex] === index && st.answerSelected, pressed && { transform: [{ translateY: 2 }] }]}><View style={[st.answerNumber, answers[questionIndex] === index && { borderColor: pink }]}><Text style={st.answerNumberText}>{index + 1}</Text></View><Text style={st.answerText}>{option}</Text>{checked && answers[questionIndex] === index && <Ionicons name={correct ? "checkmark-circle" : "close-circle"} size={24} color={correct ? pink : "#B14343"} />}</Pressable>)}</View></> : <View style={st.readingBubble}><Text style={st.readingText}>{t("You made time for yourself and your money goals. Let’s celebrate that progress.", "Dedicaste tiempo a ti y a tus metas financieras. Celebremos ese progreso.")}</Text></View>}
      </View>
      <View style={[st.lessonFooter, checked && { backgroundColor: correct ? "#FBE8F4" : "#FFF0E8" }]}>
        {checked && <Text accessibilityRole="alert" style={st.feedback}>{correct ? t("Nicely done!", "¡Muy bien!") : t("Not quite. Give it another try.", "Casi. Inténtalo de nuevo.")}</Text>}
        {!!error && <Text accessibilityRole="alert" style={st.feedback}>{error}</Text>}
        <Button disabled={busy || submitting || (!lesson && !!question && !Number.isInteger(answers[questionIndex]))} label={submitting ? t("SAVING…", "GUARDANDO…") : lesson ? t("CONTINUE", "CONTINUAR") : !question ? t("COMPLETE UNIT", "COMPLETAR UNIDAD") : !checked ? t("CHECK", "COMPROBAR") : !correct ? t("TRY AGAIN", "INTENTAR DE NUEVO") : t("CONTINUE", "CONTINUAR")} onPress={() => act(async () => {
          if (lesson) { await onLesson(step); setStep(step + 1); }
          else if (!question) { if (await onFinish(answers)) setWon(true); }
          else if (!checked) setChecked(true);
          else if (!correct) setChecked(false);
          else if (questionIndex + 1 < quiz.length) { setQuestionIndex(questionIndex + 1); setChecked(false); }
          else if (await onFinish(answers)) setWon(true);
          else setError(t("Review your answers and try again.", "Revisa tus respuestas e inténtalo de nuevo."));
        })} />
      </View>
    </>}
  </View>;
}

const st = StyleSheet.create({
  header: { minHeight: 62, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingBottom: 10, marginBottom: 2 },
  logo: { width: 36, height: 42 }, metric: { flexDirection: "row", alignItems: "center", gap: 7, minHeight: 44, paddingHorizontal: 2 }, metricText: { fontSize: 18, fontWeight: "800", color: pink },
  pathLayout: { flexDirection: "row", alignItems: "flex-start", gap: 40, width: "100%" }, pathColumn: { flex: 1.5, minWidth: 0 },
  courseLabel: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 20 }, courseLabelText: { color: "#948491", fontWeight: "800", fontSize: 13, letterSpacing: 0.8 }, guideLink: { flexDirection: "row", alignItems: "center", gap: 7, minHeight: 40 }, linkText: { fontSize: 13, fontWeight: "800", letterSpacing: 0.5, color: pink },
  unitBanner: { padding: 20, backgroundColor: pink, borderRadius: 16, borderBottomWidth: 5, borderColor: deep, flexDirection: "row", alignItems: "center", gap: 16 }, unitKicker: { color: "#FFE0F2", fontSize: 13, fontWeight: "800", letterSpacing: 0.7 }, unitTitle: { color: "#FFFFFF", fontSize: 23, fontWeight: "800", lineHeight: 29 }, guideButton: { flexDirection: "row", borderWidth: 2, borderColor: "rgba(255,255,255,0.5)", borderBottomWidth: 4, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  pathNodes: { paddingTop: 38, paddingBottom: 18, alignItems: "center", gap: 16 }, nodeRow: { width: 190, minHeight: 126, alignItems: "center", justifyContent: "flex-end", paddingTop: 10 }, nodeRing: { borderWidth: 7, borderColor: "transparent", padding: 5, borderRadius: 52 }, currentRing: { borderColor: "#F4D2E8" }, node: { overflow: "hidden", width: 76, height: 66, borderRadius: 40, backgroundColor: pink, borderBottomWidth: 7, borderColor: deep, alignItems: "center", justifyContent: "center" }, nodeDone: { backgroundColor: gold, borderColor: "#A47E2C" }, nodeFuture: { backgroundColor: "#EAE5E9", borderColor: "#D4CBD2" }, nodeReview: { backgroundColor: gold, borderColor: "#A47E2C" }, nodeCaption: { textAlign: "center", fontSize: 14, fontWeight: "700", lineHeight: 20, color: "#8D7E88", paddingTop: 5, maxWidth: 180 },
  startBubble: { paddingVertical: 9, paddingHorizontal: 17, backgroundColor: "#FFFFFF", borderRadius: 12, borderWidth: 2, borderColor: "#E8DEE5", marginBottom: 8 }, startText: { color: pink, fontSize: 15, fontWeight: "900", letterSpacing: 0.7 }, bubbleTip: { width: 10, height: 10, backgroundColor: "#FFFFFF", borderRightWidth: 2, borderBottomWidth: 2, borderColor: "#E8DEE5", position: "absolute", bottom: -6, alignSelf: "center", transform: [{ rotate: "45deg" }] },
  pathBrand: { position: "absolute", alignItems: "center", justifyContent: "center" }, brandCaption: { fontSize: 13, fontWeight: "800", color: gold, textAlign: "center" }, nodePopup: { padding: 18, width: 232, gap: 12, borderWidth: 2, borderBottomWidth: 5, borderRadius: 16, borderColor: "#E8D4E2", backgroundColor: "#FFFFFF", marginTop: 12, zIndex: 2 },
  chest: { alignItems: "center", gap: 9, padding: 15, marginTop: 6 }, chestLabel: { color: gold, fontSize: 14, fontWeight: "800" }, pathEnd: { padding: 24, marginTop: 30, marginBottom: 25, alignItems: "center", gap: 14, borderTopWidth: 2, borderColor: "#EEE8EE" }, rightRail: { flex: 1, minWidth: 300, maxWidth: 620, gap: 20, paddingTop: 0 }, questPanel: { padding: 22, borderWidth: 2, borderColor: "#E8E0E6", borderRadius: 18, gap: 17, backgroundColor: "#FFFFFF" }, panelHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }, panelTitle: { color: colors.ink, fontSize: 22, fontWeight: "800", lineHeight: 28 }, bigNumber: { color: colors.primary, fontSize: 24, fontWeight: "800" }, copy: { color: "#887B84", fontSize: 15, lineHeight: 23 }, small: { color: "#93868F", fontSize: 13, lineHeight: 20 }, questRow: { flexDirection: "row", alignItems: "center", gap: 15, paddingVertical: 10 }, questIcon: { width: 40, alignItems: "center" }, questTitle: { color: colors.ink, fontSize: 16, lineHeight: 23, fontWeight: "800" }, streakPanel: { backgroundColor: "#FFF6DF", borderRadius: 16, padding: 18, flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 15 }, railFooter: { color: "#A89AA4", fontSize: 11, lineHeight: 19, textAlign: "center", fontWeight: "700", letterSpacing: 0.5 },
  guideButtonText: { color: "#FFFFFF", fontWeight: "800", letterSpacing: 1 },
  nodeSheen: { position: "absolute", top: -8, left: 22, width: 17, height: "145%", backgroundColor: "rgba(255,255,255,0.16)", transform: [{ rotate: "40deg" }] },
  unitDivider: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 28 }, dividerLine: { height: 2, flex: 1, backgroundColor: "#E8E0E6" }, dividerTitle: { color: "#948491", fontSize: 16, fontWeight: "800", textAlign: "center", maxWidth: "70%" },
  pathLogoTile: { backgroundColor: "#FFFFFF", borderRadius: 24, alignItems: "center", justifyContent: "center", borderBottomWidth: 7, borderColor: "#E8E0E6" },
  rewardChest: { backgroundColor: "#FFF1C6", borderRadius: 14, borderWidth: 3, borderBottomWidth: 8, borderColor: "#C9A34D", alignItems: "center", justifyContent: "center" },
  freePill: { backgroundColor: "#FBE8F4", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 7 }, freePillText: { color: pink, fontWeight: "900", fontSize: 13, letterSpacing: 0.6 },
  progressMedal: { alignItems: "center", justifyContent: "center", backgroundColor: "#FFF1D1", borderRadius: 22, borderBottomWidth: 6, borderColor: "#C9A34D" },
  streakCount: { color: gold, fontSize: 46, fontWeight: "900", lineHeight: 54 }, streakCountLabel: { color: gold, fontSize: 21, fontWeight: "800" },
  weekRow: { flexDirection: "row", justifyContent: "space-between", gap: 4 }, weekDay: { flex: 1, alignItems: "center", gap: 9 }, weekLabel: { color: "#948491", fontWeight: "800", fontSize: 14 }, weekCircle: { width: 29, height: 29, borderRadius: 18, borderWidth: 2, borderColor: "#E8E0E6", alignItems: "center", justifyContent: "center" }, weekToday: { borderColor: gold }, weekComplete: { backgroundColor: gold, borderColor: gold }, weekDot: { color: "#B5A5AF", fontSize: 23, fontWeight: "800", lineHeight: 25 },
  lessonShell: { width: "100%", maxWidth: 780, alignSelf: "center", minHeight: 620, gap: 25 }, lessonTop: { flexDirection: "row", alignItems: "center", gap: 18 }, close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" }, lessonContent: { flex: 1, paddingVertical: 25, gap: 25, width: "100%", maxWidth: 620, alignSelf: "center" }, lessonEyebrow: { color: pink, fontSize: 14, fontWeight: "800" }, lessonTitle: { color: colors.ink, fontSize: 30, lineHeight: 38, fontWeight: "800", letterSpacing: -0.5 }, lessonIllustration: { alignSelf: "center", backgroundColor: "#FBE8F4", width: 136, height: 120, borderRadius: 36, alignItems: "center", justifyContent: "center", marginVertical: 12 }, coin: { position: "absolute", right: -14, bottom: -8, width: 55, height: 55, borderRadius: 30, backgroundColor: "#FFF0C4", borderWidth: 3, borderColor: gold, alignItems: "center", justifyContent: "center" }, readingBubble: { padding: 25, borderWidth: 2, borderBottomWidth: 4, borderColor: "#E5DCE3", borderRadius: 20 }, readingText: { color: colors.ink, fontSize: 19, lineHeight: 31 }, question: { color: colors.ink, fontSize: 21, lineHeight: 29, fontWeight: "700", marginBottom: 5 }, answer: { flexDirection: "row", alignItems: "center", gap: 15, padding: 15, borderWidth: 2, borderBottomWidth: 5, borderColor: "#E8E0E6", borderRadius: 16, minHeight: 70, backgroundColor: "#FFFFFF" }, answerSelected: { backgroundColor: "#FCE9F5", borderColor: pink }, answerNumber: { width: 30, height: 30, alignItems: "center", justifyContent: "center", borderWidth: 2, borderRadius: 8, borderColor: "#E8E0E6" }, answerNumberText: { fontSize: 14, color: "#9A8D96", fontWeight: "700" }, answerText: { flex: 1, color: colors.ink, fontSize: 17, lineHeight: 24, fontWeight: "600" }, lessonFooter: { padding: 20, gap: 13, borderTopWidth: 2, borderColor: "#EEE8EE", borderRadius: 16 }, feedback: { color: colors.primary, fontSize: 18, lineHeight: 26, fontWeight: "800" }, successBadge: { alignSelf: "center", padding: 25, backgroundColor: "#FFF5D7", borderRadius: 55 }, reward: { alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 12, padding: 20, borderWidth: 2, borderRadius: 16, borderColor: gold }, rewardText: { color: gold, fontWeight: "800", fontSize: 20 },
});
