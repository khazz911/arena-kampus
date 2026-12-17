import React, { useMemo, useState } from 'react';
import {
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMatches } from '../context/MatchContext';
import { Match } from '../types/match';

const STATUS_FILTERS = ['Semua', 'LIVE', 'Akan Datang', 'Selesai'];

export default function JadwalScreen() {
  const { matches, loading, refreshMatches } = useMatches();
  const [statusFilter, setStatusFilter] = useState<string>('Semua');
  const [search, setSearch] = useState<string>('');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const filtered = useMemo(() => {
    return matches.filter((m) => {
      const okStatus = statusFilter === 'Semua' || m.status === statusFilter;
      const q = search.trim().toLowerCase();
      const okSearch =
        !q ||
        m.tim_a.toLowerCase().includes(q) ||
        m.tim_b.toLowerCase().includes(q) ||
        m.cabor.toLowerCase().includes(q);
      return okStatus && okSearch;
    });
  }, [matches, statusFilter, search]);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshMatches}
            tintColor="#D4FF00"
          />
        }
      >
        <Text style={styles.pageTitle}>Jadwal Pertandingan</Text>
        <Text style={styles.pageSub}>
          Pantau seluruh jadwal dan hasil pertandingan dari database Supabase.
        </Text>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama tim atau cabang olahraga..."
            placeholderTextColor="#64748B"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Tidak ada jadwal yang sesuai filter.
            </Text>
          </View>
        ) : (
          filtered.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={styles.card}
              onPress={() => setSelectedMatch(m)}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.caborBadge}>
                  {m.cabor} • {m.babak}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    m.status === 'LIVE'
                      ? styles.stLive
                      : m.status === 'Selesai'
                      ? styles.stDone
                      : styles.stSoon,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      m.status === 'LIVE'
                        ? { color: '#FCA5A5' }
                        : m.status === 'Selesai'
                        ? { color: '#86EFAC' }
                        : { color: '#FDE68A' },
                    ]}
                  >
                    {m.status}
                  </Text>
                </View>
              </View>

              <View style={styles.matchRow}>
                <Text style={styles.teamName} numberOfLines={1}>
                  {m.tim_a}
                </Text>
                <View style={styles.scorePill}>
                  <Text style={styles.scoreText}>
                    {m.skor_a} : {m.skor_b}
                  </Text>
                </View>
                <Text style={[styles.teamName, { textAlign: 'right' }]} numberOfLines={1}>
                  {m.tim_b}
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.metaText}>
                  {m.waktu} • {m.venue}
                </Text>
                <Text style={styles.detailLink}>Detail →</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal
        transparent
        animationType="fade"
        visible={selectedMatch !== null}
        onRequestClose={() => setSelectedMatch(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalLabel}>
              {selectedMatch?.turnamen} • {selectedMatch?.cabor}
            </Text>
            <Text style={styles.modalTitle}>
              {selectedMatch?.tim_a} vs {selectedMatch?.tim_b}
            </Text>
            <Text style={styles.modalScore}>
              {selectedMatch?.skor_a} : {selectedMatch?.skor_b}
            </Text>
            <View style={styles.modalInfoList}>
              <Text style={styles.modalInfoItem}>
                Babak: {selectedMatch?.babak}
              </Text>
              <Text style={styles.modalInfoItem}>
                Status: {selectedMatch?.status}
              </Text>
              <Text style={styles.modalInfoItem}>
                Waktu: {selectedMatch?.waktu}
              </Text>
              <Text style={styles.modalInfoItem}>
                Lokasi: {selectedMatch?.venue}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setSelectedMatch(null)}
            >
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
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
    paddingBottom: 28,
  },
  pageTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 4,
  },
  pageSub: {
    color: '#94A3B8',
    fontSize: 13,
    marginBottom: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#151B26',
    borderWidth: 1,
    borderColor: '#232B3A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 13.5,
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 14,
  },
  filterRow: {
    gap: 8,
  },
  chip: {
    backgroundColor: '#151B26',
    borderWidth: 1,
    borderColor: '#232B3A',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  chipActive: {
    backgroundColor: '#D4FF00',
    borderColor: '#D4FF00',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 12.5,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#0B0F17',
  },
  emptyBox: {
    backgroundColor: '#151B26',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#232B3A',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  card: {
    backgroundColor: '#151B26',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  caborBadge: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  stLive: {
    backgroundColor: 'rgba(239,68,68,0.16)',
    borderColor: 'rgba(239,68,68,0.45)',
  },
  stDone: {
    backgroundColor: 'rgba(34,197,94,0.14)',
    borderColor: 'rgba(34,197,94,0.4)',
  },
  stSoon: {
    backgroundColor: 'rgba(245,158,11,0.14)',
    borderColor: 'rgba(245,158,11,0.4)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  teamName: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  scorePill: {
    backgroundColor: '#0B0F17',
    borderWidth: 1,
    borderColor: '#2B3548',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    marginHorizontal: 10,
  },
  scoreText: {
    color: '#D4FF00',
    fontSize: 16,
    fontWeight: '900',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#232B3A',
    paddingTop: 10,
  },
  metaText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  detailLink: {
    color: '#D4FF00',
    fontSize: 12,
    fontWeight: '700',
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
    maxWidth: 380,
    backgroundColor: '#151B26',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2B3548',
  },
  modalLabel: {
    color: '#D4FF00',
    fontSize: 11.5,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  modalScore: {
    color: '#D4FF00',
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 14,
  },
  modalInfoList: {
    backgroundColor: '#0B0F17',
    borderRadius: 12,
    padding: 12,
    gap: 6,
    marginBottom: 16,
  },
  modalInfoItem: {
    color: '#CBD5E1',
    fontSize: 13,
  },
  closeBtn: {
    backgroundColor: '#D4FF00',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#0B0F17',
    fontSize: 14,
    fontWeight: '800',
  },
});
