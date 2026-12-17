import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useMatches } from '../context/MatchContext';
import { Cabor, Match, MatchStatus } from '../types/match';

const CABOR_LIST: Cabor[] = ['Futsal', 'Pingpong', 'MLBB', 'Basket'];
const STATUS_LIST: MatchStatus[] = ['Akan Datang', 'LIVE', 'Selesai'];

export default function PanitiaScreen() {
  const { user, signOut } = useAuth();
  const { matches, loading, createMatch, updateMatch, deleteMatch } = useMatches();

  // Quick Score Updater state
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [scoreA, setScoreA] = useState<number>(0);
  const [scoreB, setScoreB] = useState<number>(0);
  const [matchStatus, setMatchStatus] = useState<MatchStatus>('LIVE');

  // Form Create / Edit Match state
  const [editingMatchId, setEditingMatchId] = useState<number | null>(null);
  const [timA, setTimA] = useState('');
  const [timB, setTimB] = useState('');
  const [cabor, setCabor] = useState<Cabor>('Futsal');
  const [babak, setBabak] = useState('Perempat final');
  const [waktu, setWaktu] = useState('16:00 WIB');
  const [venue, setVenue] = useState('GOR Universitas');
  const [formStatus, setFormStatus] = useState<MatchStatus>('Akan Datang');

  const [submitting, setSubmitting] = useState(false);
  const [flash, setFlash] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Match | null>(null);

  const selectedMatch =
    matches.find((m) => m.id === selectedId) || matches[0] || null;

  useEffect(() => {
    if (selectedMatch) {
      setSelectedId(selectedMatch.id);
      setScoreA(selectedMatch.skor_a);
      setScoreB(selectedMatch.skor_b);
      setMatchStatus(selectedMatch.status);
    }
  }, [selectedMatch?.id, selectedMatch?.skor_a, selectedMatch?.skor_b, selectedMatch?.status]);

  const showMsg = (text: string, type: 'ok' | 'err' = 'ok') => {
    setFlash({ text, type });
    setTimeout(() => setFlash(null), 3500);
  };

  const resetForm = () => {
    setEditingMatchId(null);
    setTimA('');
    setTimB('');
    setCabor('Futsal');
    setBabak('Perempat final');
    setWaktu('16:00 WIB');
    setVenue('GOR Universitas');
    setFormStatus('Akan Datang');
  };

  const handleSaveScore = async () => {
    if (!selectedMatch) return;
    setSubmitting(true);
    const { error } = await updateMatch(selectedMatch.id, {
      skor_a: scoreA,
      skor_b: scoreB,
      status: matchStatus,
    });
    setSubmitting(false);
    if (error) {
      showMsg(error, 'err');
    } else {
      showMsg(
        `Skor ${selectedMatch.tim_a} (${scoreA}) vs ${selectedMatch.tim_b} (${scoreB}) disimpan!`
      );
    }
  };

  const handleSaveMatchForm = async () => {
    if (!timA.trim() || !timB.trim() || !babak.trim() || !waktu.trim() || !venue.trim()) {
      showMsg('Lengkapi seluruh kolom pertandingan terlebih dahulu.', 'err');
      return;
    }

    setSubmitting(true);
    if (editingMatchId !== null) {
      const { error } = await updateMatch(editingMatchId, {
        tim_a: timA.trim(),
        tim_b: timB.trim(),
        cabor,
        babak: babak.trim(),
        waktu: waktu.trim(),
        venue: venue.trim(),
        status: formStatus,
      });
      setSubmitting(false);
      if (error) {
        showMsg(error, 'err');
      } else {
        resetForm();
        showMsg('Data pertandingan berhasil diperbarui!');
      }
    } else {
      const { error } = await createMatch({
        turnamen: 'PIALA REKTOR',
        tim_a: timA.trim(),
        tim_b: timB.trim(),
        cabor,
        babak: babak.trim(),
        waktu: waktu.trim(),
        venue: venue.trim(),
        status: formStatus,
        skor_a: 0,
        skor_b: 0,
      });
      setSubmitting(false);
      if (error) {
        showMsg(error, 'err');
      } else {
        resetForm();
        showMsg('Pertandingan baru berhasil ditambahkan ke Supabase!');
      }
    }
  };

  const startEditMatch = (m: Match) => {
    setEditingMatchId(m.id);
    setTimA(m.tim_a);
    setTimB(m.tim_b);
    setCabor(m.cabor);
    setBabak(m.babak);
    setWaktu(m.waktu);
    setVenue(m.venue);
    setFormStatus(m.status);
  };

  const confirmDeleteMatch = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    const { error } = await deleteMatch(target.id);
    if (error) {
      showMsg(error, 'err');
    } else {
      if (editingMatchId === target.id) resetForm();
      showMsg(`Pertandingan ${target.tim_a} vs ${target.tim_b} dihapus.`);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.accountCard}>
          <View style={styles.accountLeft}>
            <View style={styles.trophyBox}>
              <Ionicons name="shield-checkmark" size={20} color="#0B0F17" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountTitle}>PANEL PANITIA (TERAUTENTIKASI)</Text>
              <Text style={styles.accountEmail} numberOfLines={1}>
                {user?.email || 'Panitia Turnamen'}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={signOut}>
            <Ionicons name="log-out-outline" size={16} color="#FFFFFF" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {flash && (
          <View
            style={[
              styles.flashBar,
              flash.type === 'err' ? styles.flashErr : styles.flashOk,
            ]}
          >
            <Text
              style={[
                styles.flashText,
                { color: flash.type === 'err' ? '#FCA5A5' : '#A7F3D0' },
              ]}
            >
              {flash.text}
            </Text>
          </View>
        )}

        {/* UPDATE SKOR CEPAT */}
        {selectedMatch && (
          <View style={styles.card}>
            <View style={styles.cardTopRow}>
              <Text style={styles.cardTitle}>Update Skor Langsung</Text>
              <Text style={styles.badgeLime}>{selectedMatch.cabor}</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12 }}
              contentContainerStyle={{ gap: 8 }}
            >
              {matches.map((m) => {
                const active = m.id === selectedMatch.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.matchPill, active && styles.matchPillActive]}
                    onPress={() => setSelectedId(m.id)}
                  >
                    <Text
                      style={[
                        styles.matchPillText,
                        active && { color: '#0B0F17' },
                      ]}
                    >
                      {m.tim_a} vs {m.tim_b}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.scoreBoard}>
              <View style={styles.scoreSide}>
                <Text style={styles.scoreTeamName} numberOfLines={1}>
                  {selectedMatch.tim_a}
                </Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setScoreA((v) => Math.max(0, v - 1))}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.scoreVal}>{scoreA}</Text>
                  <TouchableOpacity
                    style={[styles.stepBtn, styles.stepBtnPlus]}
                    onPress={() => setScoreA((v) => v + 1)}
                  >
                    <Text style={styles.stepBtnPlusText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.scoreSide}>
                <Text style={styles.scoreTeamName} numberOfLines={1}>
                  {selectedMatch.tim_b}
                </Text>
                <View style={styles.stepperRow}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() => setScoreB((v) => Math.max(0, v - 1))}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.scoreVal}>{scoreB}</Text>
                  <TouchableOpacity
                    style={[styles.stepBtn, styles.stepBtnPlus]}
                    onPress={() => setScoreB((v) => v + 1)}
                  >
                    <Text style={styles.stepBtnPlusText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.statusRow}>
              {STATUS_LIST.map((st) => {
                const active = matchStatus === st;
                return (
                  <TouchableOpacity
                    key={st}
                    style={[styles.stChip, active && styles.stChipActive]}
                    onPress={() => setMatchStatus(st)}
                  >
                    <Text
                      style={[
                        styles.stChipText,
                        active && { color: '#0B0F17' },
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.limeBtn, submitting && { opacity: 0.6 }]}
              onPress={handleSaveScore}
              disabled={submitting}
            >
              <Ionicons name="checkmark-circle" size={18} color="#0B0F17" />
              <Text style={styles.limeBtnText}>Simpan Skor ke Supabase</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* FORM CREATE / EDIT PERTANDINGAN */}
        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <Text style={styles.cardTitle}>
              {editingMatchId !== null
                ? `Edit Pertandingan #${editingMatchId}`
                : 'Tambah Pertandingan Baru'}
            </Text>
            {editingMatchId !== null && (
              <TouchableOpacity onPress={resetForm}>
                <Text style={styles.cancelLink}>Batal Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.row2}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Tim A (contoh: Teknik)"
              placeholderTextColor="#64748B"
              value={timA}
              onChangeText={setTimA}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Tim B (contoh: Hukum)"
              placeholderTextColor="#64748B"
              value={timB}
              onChangeText={setTimB}
            />
          </View>

          <View style={styles.row2}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Babak (contoh: Semifinal)"
              placeholderTextColor="#64748B"
              value={babak}
              onChangeText={setBabak}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Waktu (contoh: 19:30 WIB)"
              placeholderTextColor="#64748B"
              value={waktu}
              onChangeText={setWaktu}
            />
          </View>

          <TextInput
            style={styles.input}
            placeholder="Venue / Lokasi (contoh: GOR Universitas)"
            placeholderTextColor="#64748B"
            value={venue}
            onChangeText={setVenue}
          />

          <Text style={styles.subLabel}>Cabang Olahraga</Text>
          <View style={styles.statusRow}>
            {CABOR_LIST.map((c) => {
              const active = cabor === c;
              return (
                <TouchableOpacity
                  key={c}
                  style={[styles.stChip, active && styles.stChipActive]}
                  onPress={() => setCabor(c)}
                >
                  <Text
                    style={[styles.stChipText, active && { color: '#0B0F17' }]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.subLabel}>Status Awal</Text>
          <View style={styles.statusRow}>
            {STATUS_LIST.map((st) => {
              const active = formStatus === st;
              return (
                <TouchableOpacity
                  key={st}
                  style={[styles.stChip, active && styles.stChipActive]}
                  onPress={() => setFormStatus(st)}
                >
                  <Text
                    style={[styles.stChipText, active && { color: '#0B0F17' }]}
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.limeBtn, submitting && { opacity: 0.6 }]}
            onPress={handleSaveMatchForm}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#0B0F17" />
            ) : (
              <Text style={styles.limeBtnText}>
                {editingMatchId !== null
                  ? 'Simpan Perubahan Pertandingan'
                  : '+ Tambah Pertandingan'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* DAFTAR PERTANDINGAN (EDIT / DELETE) */}
        <Text style={styles.listHeading}>
          Kelola Daftar Pertandingan ({matches.length})
        </Text>

        {loading && matches.length === 0 ? (
          <ActivityIndicator color="#D4FF00" />
        ) : (
          matches.map((m) => (
            <View key={m.id} style={styles.manageCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.manageMeta}>
                  {m.cabor} • {m.babak} • {m.status}
                </Text>
                <Text style={styles.manageTitle}>
                  {m.tim_a} ({m.skor_a}) vs ({m.skor_b}) {m.tim_b}
                </Text>
                <Text style={styles.manageSub}>
                  {m.waktu} • {m.venue}
                </Text>
              </View>

              <View style={styles.manageBtns}>
                <TouchableOpacity
                  style={styles.iconEditBtn}
                  onPress={() => startEditMatch(m)}
                >
                  <Ionicons name="pencil" size={15} color="#D4FF00" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconDelBtn}
                  onPress={() => setPendingDelete(m)}
                >
                  <Ionicons name="trash-outline" size={15} color="#F87171" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={pendingDelete !== null}
        onRequestClose={() => setPendingDelete(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Hapus Pertandingan?</Text>
            <Text style={styles.modalBody}>
              Yakin ingin menghapus pertandingan {pendingDelete?.tim_a} vs{' '}
              {pendingDelete?.tim_b} dari database?
            </Text>
            <View style={styles.row2}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setPendingDelete(null)}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmDelBtn}
                onPress={confirmDeleteMatch}
              >
                <Text style={styles.confirmDelText}>Ya, Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0B0F17',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#151B26',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 14,
    gap: 10,
  },
  accountLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  trophyBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#D4FF00',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountTitle: {
    color: '#D4FF00',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  accountEmail: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  flashBar: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  flashOk: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: '#10B981',
  },
  flashErr: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: '#EF4444',
  },
  flashText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#151B26',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 16,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  badgeLime: {
    color: '#0B0F17',
    backgroundColor: '#D4FF00',
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cancelLink: {
    color: '#F87171',
    fontSize: 12.5,
    fontWeight: '700',
  },
  matchPill: {
    backgroundColor: '#0B0F17',
    borderWidth: 1,
    borderColor: '#2B3548',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  matchPillActive: {
    backgroundColor: '#D4FF00',
    borderColor: '#D4FF00',
  },
  matchPillText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  scoreBoard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  scoreSide: {
    flex: 1,
    backgroundColor: '#0B0F17',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#232B3A',
  },
  scoreTeamName: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 10,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  stepBtnPlus: {
    backgroundColor: '#D4FF00',
  },
  stepBtnPlusText: {
    color: '#0B0F17',
    fontSize: 18,
    fontWeight: '900',
  },
  scoreVal: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    minWidth: 26,
    textAlign: 'center',
  },
  subLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  stChip: {
    backgroundColor: '#0B0F17',
    borderWidth: 1,
    borderColor: '#2B3548',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  stChipActive: {
    backgroundColor: '#D4FF00',
    borderColor: '#D4FF00',
  },
  stChipText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
  },
  limeBtn: {
    backgroundColor: '#D4FF00',
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  limeBtnText: {
    color: '#0B0F17',
    fontSize: 14,
    fontWeight: '800',
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    backgroundColor: '#0B0F17',
    borderWidth: 1,
    borderColor: '#2B3548',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 13.5,
    marginBottom: 10,
  },
  listHeading: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  manageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151B26',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 10,
    gap: 10,
  },
  manageMeta: {
    color: '#D4FF00',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  manageTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  manageSub: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  manageBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  iconEditBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(212, 255, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(212, 255, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconDelBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#151B26',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2B3548',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 8,
  },
  modalBody: {
    color: '#94A3B8',
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 16,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#0B0F17',
    borderWidth: 1,
    borderColor: '#2B3548',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#CBD5E1',
    fontWeight: '700',
  },
  confirmDelBtn: {
    flex: 1,
    backgroundColor: '#DC2626',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  confirmDelText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
