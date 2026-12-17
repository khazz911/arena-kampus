import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useMatches } from '../context/MatchContext';
import { Match } from '../types/match';

const CABOR_TABS = ['Semua', 'Futsal', 'Pingpong', 'MLBB', 'Basket'];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 4).toUpperCase();
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function BerandaScreen({ navigation }: { navigation: any }) {
  const { user, signOut } = useAuth();
  const { matches, loading, error, refreshMatches } = useMatches();
  const [selectedCabor, setSelectedCabor] = useState<string>('Semua');

  const filtered = useMemo(() => {
    if (selectedCabor === 'Semua') return matches;
    return matches.filter((m) => m.cabor === selectedCabor);
  }, [matches, selectedCabor]);

  const liveMatches = useMemo(
    () => filtered.filter((m) => m.status === 'LIVE'),
    [filtered]
  );
  const upcomingMatches = useMemo(
    () => filtered.filter((m) => m.status === 'Akan Datang'),
    [filtered]
  );

  const displayName =
    (user?.user_metadata?.full_name as string) || user?.email || 'Panitia';

  const renderLiveCard = (m: Match) => (
    <View key={m.id} style={styles.liveCard}>
      <View style={styles.liveTopRow}>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveBadgeText}>LIVE • {m.waktu}</Text>
        </View>
        <Text style={styles.caborMeta}>
          {m.cabor} • {m.babak}
        </Text>
      </View>

      <View style={styles.scoreRow}>
        <View style={styles.teamCol}>
          <View style={[styles.teamLogo, styles.teamLogoA]}>
            <Text style={styles.teamLogoText}>{initials(m.tim_a)}</Text>
          </View>
          <Text style={styles.teamName} numberOfLines={1}>
            {m.tim_a}
          </Text>
        </View>

        <Text style={styles.scoreBig}>
          {m.skor_a} : {m.skor_b}
        </Text>

        <View style={styles.teamCol}>
          <View style={[styles.teamLogo, styles.teamLogoB]}>
            <Text style={styles.teamLogoText}>{initials(m.tim_b)}</Text>
          </View>
          <Text style={styles.teamName} numberOfLines={1}>
            {m.tim_b}
          </Text>
        </View>
      </View>

      <View style={styles.liveFooter}>
        <Text style={styles.venueText}>{m.venue}</Text>
        <TouchableOpacity
          style={styles.watchBtn}
          onPress={() => navigation.navigate('Panitia')}
        >
          <Text style={styles.watchBtnText}>Pantau skor</Text>
          <Ionicons name="arrow-forward" size={14} color="#D4FF00" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refreshMatches}
          tintColor="#D4FF00"
        />
      }
    >
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Ionicons name="flash" size={18} color="#0B0F17" />
          </View>
          <View>
            <Text style={styles.brandTitle}>ARENA</Text>
            <Text style={styles.brandSub}>K A M P U S</Text>
          </View>
        </View>

        <View style={styles.topActions}>
          <View style={styles.userPill}>
            <Ionicons name="person-circle-outline" size={15} color="#D4FF00" />
            <Text style={styles.userPillText} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutIconBtn} onPress={signOut}>
            <Ionicons name="log-out-outline" size={18} color="#F87171" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.dateLabel}>TURNAMEN KAMPUS TERPADU</Text>
      <Text style={styles.heroHeadline}>SATU KAMPUS, SATU ARENA</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {CABOR_TABS.map((c) => {
          const active = selectedCabor === c;
          return (
            <TouchableOpacity
              key={c}
              style={[styles.filterChip, active && styles.filterChipActive]}
              onPress={() => setSelectedCabor(c)}
            >
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}
              >
                {c}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.featuredCard}>
        <View style={styles.featuredTagRow}>
          <Ionicons name="trophy" size={14} color="#0B0F17" />
          <Text style={styles.featuredTag}>TURNAMEN UNGGULAN</Text>
        </View>
        <Text style={styles.featuredTitle}>PIALA REKTOR</Text>
        <Text style={styles.featuredMeta}>
          Futsal • Pingpong • MLBB • {matches.length} Laga Terdaftar
        </Text>
        <View style={styles.featuredBottom}>
          <Text style={styles.featuredVenue}>GOR Universitas UIN Ar-Raniry</Text>
          <TouchableOpacity
            style={styles.featuredLink}
            onPress={() => navigation.navigate('Bracket')}
          >
            <Text style={styles.featuredLinkText}>Lihat turnamen</Text>
            <Ionicons name="arrow-up-outline" size={14} color="#0B0F17" style={{ transform: [{ rotate: '45deg' }] }} />
          </TouchableOpacity>
        </View>
      </View>

      {error && (
        <View style={styles.errBox}>
          <Text style={styles.errText}>Gagal memuat data Supabase: {error}</Text>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Sedang berlangsung</Text>
        <Text style={styles.sectionCount}>
          {liveMatches.length} pertandingan
        </Text>
      </View>

      {loading && matches.length === 0 ? (
        <ActivityIndicator color="#D4FF00" style={{ marginVertical: 20 }} />
      ) : liveMatches.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Tidak ada pertandingan LIVE untuk filter ini.
          </Text>
        </View>
      ) : (
        liveMatches.map(renderLiveCard)
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Berikutnya</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Jadwal')}>
          <Text style={styles.sectionLink}>Semua jadwal</Text>
        </TouchableOpacity>
      </View>

      {upcomingMatches.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Belum ada jadwal mendatang.</Text>
        </View>
      ) : (
        upcomingMatches.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={styles.nextCard}
            onPress={() => navigation.navigate('Jadwal')}
          >
            <View style={styles.nextTimeCol}>
              <Text style={styles.nextTime}>{m.waktu}</Text>
              <Text style={styles.nextDay}>{m.cabor}</Text>
            </View>
            <View style={styles.nextDivider} />
            <View style={styles.nextInfo}>
              <Text style={styles.nextTeams}>
                {m.tim_a} vs {m.tim_b}
              </Text>
              <Text style={styles.nextMeta}>
                {m.babak} • {m.venue}
              </Text>
            </View>
            <Ionicons name="notifications-outline" size={18} color="#D4FF00" />
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#D4FF00',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  brandSub: {
    color: '#D4FF00',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#151B26',
    borderWidth: 1,
    borderColor: '#232B3A',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    maxWidth: 145,
  },
  userPillText: {
    color: '#E2E8F0',
    fontSize: 11.5,
    fontWeight: '600',
  },
  logoutIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#151B26',
    borderWidth: 1,
    borderColor: '#232B3A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  heroHeadline: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 14,
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 14,
  },
  filterRow: {
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#151B26',
    borderWidth: 1,
    borderColor: '#232B3A',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  filterChipActive: {
    backgroundColor: '#D4FF00',
    borderColor: '#D4FF00',
  },
  filterText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#0B0F17',
  },
  featuredCard: {
    backgroundColor: '#D4FF00',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
  },
  featuredTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  featuredTag: {
    color: '#0B0F17',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  featuredTitle: {
    color: '#0B0F17',
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 4,
  },
  featuredMeta: {
    color: '#1E293B',
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 14,
  },
  featuredBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(11,15,23,0.15)',
    paddingTop: 10,
  },
  featuredVenue: {
    color: '#0B0F17',
    fontSize: 12,
    fontWeight: '700',
  },
  featuredLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredLinkText: {
    color: '#0B0F17',
    fontSize: 12.5,
    fontWeight: '800',
  },
  errBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    borderColor: '#EF4444',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errText: {
    color: '#FCA5A5',
    fontSize: 12.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionCount: {
    color: '#D4FF00',
    fontSize: 12.5,
    fontWeight: '700',
  },
  sectionLink: {
    color: '#D4FF00',
    fontSize: 12.5,
    fontWeight: '700',
  },
  liveCard: {
    backgroundColor: '#151B26',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 12,
  },
  liveTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  liveBadgeText: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '800',
  },
  caborMeta: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '600',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  teamCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  teamLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  teamLogoA: {
    backgroundColor: 'rgba(212, 255, 0, 0.12)',
    borderColor: 'rgba(212, 255, 0, 0.45)',
  },
  teamLogoB: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderColor: 'rgba(59, 130, 246, 0.45)',
  },
  teamLogoText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  teamName: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  scoreBig: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    paddingHorizontal: 14,
  },
  liveFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#232B3A',
    paddingTop: 10,
  },
  venueText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  watchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  watchBtnText: {
    color: '#D4FF00',
    fontSize: 12.5,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: '#151B26',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 14,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  nextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151B26',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 10,
    gap: 12,
  },
  nextTimeCol: {
    minWidth: 64,
  },
  nextTime: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  nextDay: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  nextDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#232B3A',
  },
  nextInfo: {
    flex: 1,
  },
  nextTeams: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  nextMeta: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
});
