// app/(tabs)/templates.tsx
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../constants/ThemeContext';
import { FONTS } from '../../constants/theme';
import { Exercise, getExercises } from '../../store/exerciseStore';
import { newId } from '../../store/sessionStore';
import {
  deleteTemplate,
  getTemplates,
  saveTemplate,
  Template,
  TemplateExercise,
} from '../../store/templateStore';

export default function TemplatesScreen() {
  const { C, isDark } = useTheme();
  const onAccent = isDark ? '#000' : '#fff';
  const [templates, setTemplates] = useState<Template[]>([]);
  const [library, setLibrary] = useState<Exercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [tName, setTName] = useState('');
  const [tExercises, setTExercises] = useState<TemplateExercise[]>([]);

  // Add exercise picker state
  const [addMode, setAddMode] = useState(false);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('10');

  const loadData = useCallback(() => {
    setTemplates(getTemplates());
    setLibrary(getExercises());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  function openCreate() {
    setEditId(null);
    setTName('');
    setTExercises([]);
    setAddMode(false);
    setModalVisible(true);
  }

  function openEdit(tpl: Template) {
    setEditId(tpl.id);
    setTName(tpl.name);
    setTExercises([...tpl.exercises]);
    setAddMode(false);
    setModalVisible(true);
  }

  function handleSaveTemplate() {
    if (!tName.trim() || !tExercises.length) return;
    const template: Template = {
      id: editId ?? newId(),
      name: tName.trim(),
      exercises: tExercises,
    };
    saveTemplate(template);
    setModalVisible(false);
    loadData();
  }

  function handleDelete(tpl: Template) {
    Alert.alert(
      'Delete template?',
      `Remove "${tpl.name}" from your templates?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTemplate(tpl.id);
            loadData();
          },
        },
      ]
    );
  }

  function addFromLibrary(ex: Exercise) {
    setTExercises((prev) => [
      ...prev,
      { name: ex.name, sets: ex.sets, reps: ex.reps, imageUri: ex.imageUri },
    ]);
    setAddMode(false);
  }

  function addManual() {
    if (!exName.trim()) return;
    setTExercises((prev) => [
      ...prev,
      {
        name: exName.trim(),
        sets: parseInt(exSets, 10) || 1,
        reps: parseInt(exReps, 10) || 1,
      },
    ]);
    setExName('');
    setExSets('3');
    setExReps('10');
    setAddMode(false);
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: C.bg }]}>
      <View style={s.header}>
        <Text style={[s.title, { color: C.green4 }]}>TEMPLATES</Text>
        <Text style={[s.subtitle, { color: C.textMuted }]}>
          {templates.length} SAVED TEMPLATES
        </Text>
      </View>

      <ScrollView contentContainerStyle={s.list} showsVerticalScrollIndicator={false}>
        {templates.map((tpl) => (
          <View key={tpl.id} style={[s.card, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={s.cardLeft}>
              <Text style={[s.tplName, { color: C.textPrimary }]}>{tpl.name}</Text>
              <Text style={[s.tplCount, { color: C.green4 }]}>
                {tpl.exercises.length} EXERCISES
              </Text>
            </View>
            <View style={s.cardActions}>
              <TouchableOpacity onPress={() => openEdit(tpl)} style={s.iconBtn}>
                <Ionicons name="pencil-outline" size={18} color={C.green3} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(tpl)} style={s.iconBtn}>
                <Ionicons name="trash-outline" size={18} color="#f85149" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={[s.fab, { backgroundColor: C.green4 }]} onPress={openCreate}>
        <Ionicons name="add" size={28} color={onAccent} />
      </TouchableOpacity>

      {/* Slide-Down Top Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setModalVisible(false)} />
          <View style={[s.modalContent, { backgroundColor: C.surface, borderColor: C.border, paddingTop: (StatusBar.currentHeight || 20) + 16 }]}>
            <Text style={[s.modalTitle, { color: C.textPrimary }]}>
              {editId ? 'EDIT TEMPLATE' : 'NEW TEMPLATE'}
            </Text>

            <ScrollView
              style={s.modalBody}
              contentContainerStyle={{ gap: 12, paddingBottom: 4 }}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              <TextInput
                style={[s.input, { backgroundColor: C.bg, borderColor: C.border, color: C.textPrimary }]}
                placeholder="Template Name (e.g. Push Day)"
                placeholderTextColor={C.textMuted}
                value={tName}
                onChangeText={setTName}
                autoFocus={!editId}
              />

              {/* Added exercises list */}
              {tExercises.length > 0 && (
                <ScrollView
                  style={s.exList}
                  contentContainerStyle={{ gap: 6, paddingRight: 4 }}
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator
                  persistentScrollbar
                >
                  {tExercises.map((ex, idx) => (
                    <View key={idx} style={[s.exRow, { backgroundColor: C.bg, borderColor: C.border }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        {ex.imageUri ? (
                          <Image source={{ uri: ex.imageUri }} style={s.rowThumb} />
                        ) : (
                          <View style={[s.rowThumbPlaceholder, { backgroundColor: C.surface, borderColor: C.border }]}>
                            <Ionicons name="barbell-outline" size={12} color={C.green3} />
                          </View>
                        )}
                        <Text style={[s.exRowTxt, { color: C.textPrimary }]} numberOfLines={1}>
                          {ex.name} ({ex.sets}×{ex.reps})
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => setTExercises((prev) => prev.filter((_, i) => i !== idx))}>
                        <Ionicons name="close-circle" size={16} color={C.textMuted} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}

              {!addMode ? (
                <TouchableOpacity style={[s.addBtn, { borderColor: C.green3 }]} onPress={() => setAddMode(true)}>
                  <Text style={[s.addBtnTxt, { color: C.green3 }]}>+ ADD EXERCISE</Text>
                </TouchableOpacity>
              ) : (
                <View style={[s.addBox, { backgroundColor: C.bg, borderColor: C.border }]}>
                  <Text style={[s.addBoxTitle, { color: C.textMuted }]}>PICK FROM LIBRARY</Text>
                  {library.length === 0 ? (
                    <Text style={[s.emptyHint, { color: C.textMuted }]}>No exercises in library yet.</Text>
                  ) : (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={s.libScrollContent}
                    >
                      {library.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          style={[s.chip, { backgroundColor: C.surface, borderColor: C.border }]}
                          onPress={() => addFromLibrary(item)}
                        >
                          {item.imageUri ? (
                            <Image source={{ uri: item.imageUri }} style={s.chipThumb} />
                          ) : (
                            <View style={[s.chipThumbPlaceholder, { backgroundColor: C.bg, borderColor: C.border }]}>
                              <Ionicons name="barbell-outline" size={10} color={C.green3} />
                            </View>
                          )}
                          <Text style={[s.chipTxt, { color: C.textPrimary }]}>{item.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}

                  <Text style={[s.addBoxTitle, { color: C.textMuted, marginTop: 8 }]}>OR MANUAL</Text>
                  <TextInput
                    style={[s.input, { backgroundColor: C.surface, borderColor: C.border, color: C.textPrimary }]}
                    placeholder="Name"
                    placeholderTextColor={C.textMuted}
                    value={exName}
                    onChangeText={setExName}
                  />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                      style={[s.input, { flex: 1, backgroundColor: C.surface, borderColor: C.border, color: C.textPrimary }]}
                      keyboardType="number-pad"
                      placeholder="Sets"
                      placeholderTextColor={C.textMuted}
                      value={exSets}
                      onChangeText={setExSets}
                    />
                    <TextInput
                      style={[s.input, { flex: 1, backgroundColor: C.surface, borderColor: C.border, color: C.textPrimary }]}
                      keyboardType="number-pad"
                      placeholder="Reps"
                      placeholderTextColor={C.textMuted}
                      value={exReps}
                      onChangeText={setExReps}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                      style={[s.btnCancel, { borderColor: C.border }]}
                      onPress={() => setAddMode(false)}
                    >
                      <Text style={[s.btnCancelTxt, { color: C.textMuted }]}>CLOSE</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        s.btnSave,
                        { flex: 1, backgroundColor: C.green4, opacity: exName.trim() ? 1 : 0.45 },
                      ]}
                      disabled={!exName.trim()}
                      onPress={addManual}
                    >
                      <Text style={[s.btnSaveTxt, { color: onAccent }]}>ADD TO TEMPLATE</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={[s.modalActions, { backgroundColor: C.surface, borderTopColor: C.border }]}>
              <TouchableOpacity style={[s.btnCancel, { borderColor: C.border }]} onPress={() => setModalVisible(false)}>
                <Text style={[s.btnCancelTxt, { color: C.textMuted }]}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  s.btnSave,
                  {
                    flex: 1,
                    backgroundColor: C.green4,
                    opacity: tName.trim() && tExercises.length > 0 ? 1 : 0.45,
                  },
                ]}
                disabled={!tName.trim() || tExercises.length === 0}
                onPress={handleSaveTemplate}
              >
                <Text style={[s.btnSaveTxt, { color: onAccent }]}>SAVE TEMPLATE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 20, paddingBottom: 10 },
  title: { fontFamily: FONTS.display, fontSize: 30, letterSpacing: 8, fontWeight: '700' },
  subtitle: { fontSize: 11, letterSpacing: 1.5, marginTop: 4 },
  list: { padding: 20, paddingBottom: 100, gap: 12 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12, borderWidth: 1 },
  cardLeft: { flex: 1 },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tplName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  tplCount: { fontSize: 11, letterSpacing: 1, fontWeight: '700' },
  iconBtn: { padding: 6 },
  fab: { position: 'absolute', right: 20, bottom: 30, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-start' },
  modalContent: { borderBottomLeftRadius: 20, borderBottomRightRadius: 20, borderWidth: 1, padding: 20, gap: 12, flexDirection: 'column', maxHeight: '85%' },
  modalTitle: { fontFamily: FONTS.display, fontSize: 18, letterSpacing: 2, marginBottom: 4 },
  modalBody: { flexGrow: 0, flexShrink: 1 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 14 },
  exList: { maxHeight: 220, flexGrow: 0, flexShrink: 1 },
  exRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 10, borderRadius: 6, borderWidth: 1 },
  rowThumb: { width: 24, height: 24, borderRadius: 4 },
  rowThumbPlaceholder: { width: 24, height: 24, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  exRowTxt: { fontSize: 12, fontWeight: '600', flex: 1 },
  addBtn: { borderWidth: 1, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  addBtnTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  addBox: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 8, marginTop: 4 },
  addBoxTitle: { fontSize: 9, letterSpacing: 1, fontWeight: '700' },
  emptyHint: { fontSize: 11, paddingVertical: 4 },
  libScrollContent: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  chip: { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipThumb: { width: 16, height: 16, borderRadius: 8 },
  chipThumbPlaceholder: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chipTxt: { fontSize: 11, fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 4, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, flexShrink: 0 },
  btnCancel: { flex: 1, borderWidth: 1, borderRadius: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  btnCancelTxt: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  btnSave: { borderRadius: 8, paddingVertical: 12, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center' },
  btnSaveTxt: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
});