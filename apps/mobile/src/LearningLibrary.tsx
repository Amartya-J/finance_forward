import React, { useRef, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { Row } from "./domain";
import { colors } from "./ui";

type Shelf = { name: string; rows: Row[] };
type Props = {
  shelves: Shelf[];
  es: boolean;
  title: (r: Row) => string;
  open: (r: Row) => void;
  complete: (r: Row) => boolean;
};
const serif = Platform.OS === "ios" ? "Georgia" : "serif";

function ShelfTour({
  groups,
  es,
  title,
  open,
  complete,
}: Omit<Props, "shelves"> & { groups: Shelf[] }) {
  const rail = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const bays = groups.flatMap((group) =>
    Array.from({ length: Math.ceil(group.rows.length / 2) }, (_, i) => ({
      name: group.name,
      rows: group.rows.slice(i * 2, i * 2 + 2),
    })),
  );
  const move = (step: number) =>
    rail.current?.scrollTo({
      x: Math.max(0, Math.min(bays.length - 1, page + step)) * width,
      animated: true,
    });
  return (
    <View style={st.tour}>
      <View style={st.tourHead}>
        <Text style={st.plaque}>{es ? "SALA DE LECTURA" : "READING ROOM"}</Text>
        <Text style={st.tourNote}>
          {es
            ? "Recorre los estantes y abre un título."
            : "Swipe through the shelves and open a title."}
        </Text>
      </View>
      <View
        style={{
          height: Math.max(235, Math.min(370, width * 0.55)),
          overflow: "hidden",
        }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <Image
          accessible={false}
          source={require("../assets/reading-room.jpg")}
          resizeMode="cover"
          style={{ position: "absolute", width: "100%", height: "100%" }}
        />
        {!!width && (
          <ScrollView
            ref={rail}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={100}
            onScroll={(e) => {
              const next = Math.min(
                bays.length - 1,
                Math.round(e.nativeEvent.contentOffset.x / width),
              );
              setPage((old) => (old === next ? old : next));
            }}
          >
            {bays.map(({ name, rows }) => (
              <View
                key={rows[0].id}
                style={{
                  width,
                  justifyContent: "flex-end",
                  padding: 14,
                  gap: 7,
                }}
              >
                <Text style={st.roomLabel}>{name}</Text>
                <View style={st.tourLinks}>
                  {rows.map((row) => (
                    <Pressable
                      key={row.id}
                      accessibilityRole="button"
                      onPress={() => open(row)}
                      style={st.tourBook}
                    >
                      <Text style={st.tourTitle}>
                        {title(row)} {complete(row) ? "✓" : "↗"}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
      <View style={st.tourNav}>
        <Text style={st.plaque}>
          {es ? "ESTANTE" : "SHELF"} {page + 1} / {bays.length}
        </Text>
        <View style={st.inline}>
          {[-1, 1].map((dir) => {
            const off = dir < 0 ? page === 0 : page === bays.length - 1;
            return (
              <Pressable
                key={dir}
                accessibilityRole="button"
                accessibilityLabel={
                  dir < 0
                    ? es
                      ? "Estante anterior"
                      : "Previous shelf"
                    : es
                      ? "Estante siguiente"
                      : "Next shelf"
                }
                disabled={off}
                onPress={() => move(dir)}
                style={[st.arrow, off && { opacity: 0.4 }]}
              >
                <Text style={st.tourTitle}>{dir < 0 ? "←" : "→"}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function LearningLibrary({
  shelves,
  es,
  title,
  open,
  complete,
}: Props) {
  const [query, setQuery] = useState("");
  const [gallery, setGallery] = useState(false);
  const [category, setCategory] = useState(-1);
  const tr = (en: string, sp: string) => (es ? sp : en);
  const groups = shelves
    .map((s, i) => ({
      ...s,
      rows:
        category === -1 || category === i
          ? s.rows.filter((r) =>
              title(r)
                .toLocaleLowerCase()
                .includes(query.trim().toLocaleLowerCase()),
            )
          : [],
    }))
    .filter((s) => s.rows.length);
  return (
    <View style={st.page}>
      <View style={st.lead}>
        <Text style={st.kicker}>
          {tr("LEARNING LIBRARY", "BIBLIOTECA DE APRENDIZAJE")}
        </Text>
        <Text accessibilityRole="header" style={st.heading}>
          {tr("Lessons and readings", "Lecciones y lecturas")}
        </Text>
        <Text style={st.body}>
          {tr(
            "Start with a budgeting lesson, read a short story, or find a worksheet to use at home.",
            "Empieza con una lección de presupuesto, lee un cuento o busca una hoja de trabajo para usar en casa.",
          )}
        </Text>
      </View>
      <View style={st.tools}>
        <Text style={st.meta}>{tr("Find a title", "Buscar un título")}</Text>
        <TextInput
          accessibilityLabel={tr("Find a title", "Buscar un título")}
          value={query}
          onChangeText={setQuery}
          placeholder={tr("Search the library", "Buscar en la biblioteca")}
          placeholderTextColor={colors.muted}
          style={st.search}
        />
        <View style={st.inline}>
          {[tr("All", "Todo"), ...shelves.map((s) => s.name)].map(
            (label, i) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityState={{ selected: category === i - 1 }}
                onPress={() => setCategory(i - 1)}
                style={[st.filter, category === i - 1 && st.current]}
              >
                <Text
                  style={[st.filterLabel, category === i - 1 && st.selected]}
                >
                  {label}
                </Text>
              </Pressable>
            ),
          )}
        </View>
      </View>
      <View style={st.viewRow}>
        <Text style={st.meta}>{tr("Browse by", "Ver por")}</Text>
        {[false, true].map((isGallery) => (
          <Pressable
            key={String(isGallery)}
            accessibilityRole="button"
            accessibilityState={{ selected: gallery === isGallery }}
            onPress={() => setGallery(isGallery)}
            style={[st.viewLink, gallery === isGallery && st.activeView]}
          >
            <Text style={st.filterLabel}>
              {isGallery
                ? tr("Reading room", "Sala de lectura")
                : tr("Index", "Índice")}
            </Text>
          </Pressable>
        ))}
      </View>
      {!groups.length ? (
        <Text style={st.body}>
          {tr(
            "No matching titles. Try another word or choose All.",
            "No hay títulos que coincidan. Prueba otra palabra o elige Todo.",
          )}
        </Text>
      ) : gallery ? (
        <ShelfTour
          key={query + ":" + category}
          groups={groups}
          es={es}
          title={title}
          open={open}
          complete={complete}
        />
      ) : (
        groups.map((group) => (
          <View key={group.name} style={st.group}>
            <Text accessibilityRole="header" style={st.groupTitle}>
              {group.name}
            </Text>
            {group.rows.map((row) => (
              <Pressable
                key={row.id}
                accessibilityRole="button"
                accessibilityLabel={title(row)}
                onPress={() => open(row)}
                style={({ pressed }) => [
                  st.catalogRow,
                  pressed && { backgroundColor: colors.canvas },
                ]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={st.rowTitle}>{title(row)}</Text>
                  {!!row.description && (
                    <Text style={st.detail}>
                      {(es && row.description_es) || row.description}
                    </Text>
                  )}
                  {complete(row) && (
                    <Text style={st.meta}>
                      {tr("✓ Completed", "✓ Completado")}
                    </Text>
                  )}
                </View>
                <Text style={st.glyph}>↗</Text>
              </Pressable>
            ))}
          </View>
        ))
      )}
    </View>
  );
}
const st = StyleSheet.create({
  page: { gap: 18 },
  lead: { gap: 8 },
  kicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: colors.primary,
  },
  heading: { fontFamily: serif, fontSize: 34, color: colors.ink },
  body: { fontSize: 16, lineHeight: 23, color: colors.muted },
  meta: { fontSize: 13, fontWeight: "700", color: colors.ink },
  tools: { gap: 8 },
  search: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 3,
    minHeight: 46,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 16,
  },
  inline: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  filter: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
    justifyContent: "center",
  },
  current: { backgroundColor: colors.primary },
  filterLabel: { fontSize: 14, fontWeight: "600", color: colors.primary },
  selected: { color: "white" },
  viewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  viewLink: {
    paddingVertical: 13,
    borderBottomWidth: 3,
    borderColor: "transparent",
  },
  activeView: { borderColor: colors.primary },
  group: { gap: 0 },
  groupTitle: {
    fontFamily: serif,
    fontSize: 23,
    color: colors.ink,
    marginBottom: 4,
  },
  catalogRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  rowTitle: { fontSize: 17, fontWeight: "600", color: colors.primary },
  detail: { fontSize: 14, lineHeight: 20, color: colors.muted },
  glyph: { fontSize: 17, color: colors.primary },
  tour: { backgroundColor: "#211c18" },
  tourHead: { padding: 14, gap: 5 },
  plaque: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.3,
    color: "#ebca8d",
  },
  tourNote: { fontSize: 14, color: "#fff4df" },
  roomLabel: {
    color: "#fff4df",
    backgroundColor: "#30261f",
    alignSelf: "flex-start",
    padding: 5,
  },
  tourLinks: { flexDirection: "row", gap: 7 },
  tourBook: {
    flex: 1,
    padding: 12,
    borderLeftWidth: 3,
    borderColor: "#e3bd7a",
    backgroundColor: "rgba(35,27,23,.95)",
    justifyContent: "center",
  },
  tourTitle: { fontFamily: serif, fontSize: 17, color: "#fff5df" },
  tourNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
  },
  arrow: {
    borderWidth: 1,
    borderColor: "#997e59",
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
