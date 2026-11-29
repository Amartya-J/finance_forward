import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "../../core/appearance";
import type { Row } from "../../core/domain";
import Ionicons from "../../components/AppIcons";

type Shelf = { name: string; rows: Row[] };
const covers = ["#EED578", "#F1D8D8", "#D7E5DB", "#E5D9F0", "#F0E2CA"];

export default function LearningLibrary({ shelves, es, title, open, complete }: {
  shelves: Shelf[]; es: boolean; title: (r: Row) => string; open: (r: Row) => void; complete: (r: Row) => boolean;
}) {
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState("all");
  const { width } = useWindowDimensions();
  const t = (en: string, sp: string) => es ? sp : en;
  const rows = shelves.flatMap((group, groupIndex) => group.rows.map((row, index) => ({ row, group: group.name, groupIndex, index })));
  const shown = rows.filter(item => (shelf === "all" || item.group === shelf) && title(item.row).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  return <View style={st.room}>
    <View style={st.hero}>
      <View style={st.libraryBadge}><Ionicons name="book" size={40} color="#C6358D" /></View>
      <Text style={st.kicker}>{t("FINANCE FORWARD  /  READING ROOM", "FINANCE FORWARD  /  SALA DE LECTURA")}</Text>
      <Text accessibilityRole="header" style={st.title}>{t("Your learning library.", "Tu biblioteca de aprendizaje.")}</Text>
      <Text style={st.heroBody}>{t("Guides, stories and lessons for every stage of your money journey.", "Guías, historias y lecciones para cada etapa de tu camino financiero.")}</Text>
    </View>
    <View style={st.catalog}>
      <View style={st.catalogHeading}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={st.eyebrow}>{t("THE COLLECTION", "LA COLECCIÓN")}</Text>
          <Text accessibilityRole="header" style={st.catalogTitle}>{t("Browse the library", "Explora la biblioteca")}</Text>
        </View>
        <Text style={st.count}>{shown.length} {shown.length === 1 ? t("title", "título") : t("titles", "títulos")}</Text>
      </View>
      <TextInput accessibilityLabel={t("Find a title", "Buscar un título")} placeholder={t("Search by title…", "Buscar por título…")} placeholderTextColor="#7D6C74" value={query} onChangeText={setQuery} style={st.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.filters}>
        {[{ name: "all", label: t("All titles", "Todos") }, ...shelves.map(group => ({ name: group.name, label: group.name }))].map(item =>
          <Pressable key={item.name} accessibilityRole="button" accessibilityState={{ selected: shelf === item.name }} onPress={() => setShelf(item.name)} style={[st.filter, shelf === item.name && st.filterActive]}>
            <Text style={[st.filterText, shelf === item.name && st.filterTextActive]}>{item.label}</Text>
          </Pressable>
        )}
      </ScrollView>
      <View style={st.grid}>
        {shown.map(({ row, group, groupIndex, index }) =>
          <Pressable key={group + ":" + row.id} accessibilityRole="button" accessibilityLabel={title(row)} onPress={() => open(row)} style={({ pressed }) => [st.book, { width: width >= 850 ? "32%" : "100%", opacity: pressed ? 0.72 : 1 }]}>
            <View style={[st.bookMark, { backgroundColor: covers[groupIndex % covers.length] }]}>
              <Text style={st.bookNumber}>{String(index + 1).padStart(2, "0")}</Text><Text style={st.bookArrow}><Ionicons name="book-outline" size={24} color="#662044" /></Text>
            </View>
            <View style={st.bookContent}>
              <Text numberOfLines={1} style={st.bookGroup}>{group.toLocaleUpperCase()}</Text>
              <Text style={st.bookTitle}>{title(row)}</Text>
              <Text style={st.bookState}>{complete(row) ? t("✓ Completed", "✓ Completado") : t("Open title", "Abrir título")}</Text>
            </View>
          </Pressable>
        )}
      </View>
      {!shown.length && <View style={st.empty}><Text style={st.emptyTitle}>{t("No titles found", "No se encontraron títulos")}</Text><Text style={st.emptyBody}>{t("Try another word or choose All titles.", "Prueba otra palabra o elige Todos.")}</Text></View>}
    </View>
  </View>;
}

const st = StyleSheet.create({
  room: { backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#E8E0E6", borderRadius: 18, overflow: "hidden" },
  hero: { padding: 26, gap: 12, backgroundColor: "#FCEBF6", borderBottomWidth: 2, borderColor: "#F1D6E7" },
  libraryBadge: { width: 76, height: 76, borderRadius: 22, backgroundColor: "#FFFFFF", borderWidth: 2, borderBottomWidth: 5, borderColor: "#ECC3DE", alignItems: "center", justifyContent: "center", marginBottom: 5 },
  kicker: { color: "#A82E75", fontSize: 12, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: "#46213A", fontWeight: "800", fontSize: 32, lineHeight: 39, letterSpacing: -0.8, maxWidth: 680 },
  heroBody: { color: "#7C5B70", fontSize: 16, lineHeight: 22, maxWidth: 580 },
  catalog: { padding: 22, gap: 21 },
  catalogHeading: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  eyebrow: { color: "#A62F73", fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  catalogTitle: { color: "#321C2C", fontSize: 27, fontWeight: "800", letterSpacing: -0.8 },
  count: { color: "#6A5A61", fontSize: 12, fontWeight: "700" },
  search: { borderWidth: 1, borderColor: "#BFAEB4", backgroundColor: "#FFFFFF", borderRadius: 10, minHeight: 52, paddingHorizontal: 16, color: "#321C2C", fontSize: 15 },
  filters: { gap: 8, paddingBottom: 3 },
  filter: { paddingVertical: 11, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: "#C9BAC0", backgroundColor: "#FFFDF9" },
  filterActive: { backgroundColor: "#662044", borderColor: "#662044" },
  filterText: { color: "#543D4B", fontSize: 13, fontWeight: "700" },
  filterTextActive: { color: "#FFFFFF" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  book: { flexDirection: "row", minHeight: 156, backgroundColor: "#FFFFFF", borderWidth: 2, borderBottomWidth: 5, borderColor: "#E8E0E6", borderRadius: 16, overflow: "hidden" },
  bookMark: { width: 58, alignItems: "center", justifyContent: "space-between", paddingVertical: 16 },
  bookNumber: { color: "#47253A", fontSize: 12, fontWeight: "800" },
  bookArrow: { color: "#47253A", fontSize: 22, fontWeight: "700" },
  bookContent: { flex: 1, padding: 16, justifyContent: "space-between", gap: 10 },
  bookGroup: { color: "#9C316C", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  bookTitle: { color: "#2E2430", fontWeight: "700", fontSize: 20, lineHeight: 24 },
  bookState: { color: "#68545F", fontSize: 12, fontWeight: "700" },
  empty: { padding: 24, backgroundColor: "#F4EEE7", borderRadius: 8, gap: 6 },
  emptyTitle: { color: "#321C2C", fontSize: 18, fontWeight: "800" },
  emptyBody: { color: "#68545F", fontSize: 14 },
});
