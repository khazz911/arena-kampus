import React, { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMatches } from '../context/MatchContext';
import { Match } from '../types/match';

export default function BracketScreen() {
  const { matches, loading, refreshMatches } = useMatches();

  const grouped = useMemo(() => {
    const map: Record<string, Match[]> = {};
    for (const m of matches) {
      const key = m.babak || 'Babak Utama';
      if (!map[key]) map[key] = [];
      map[key].push(m);
    }
    return Object.entries(map);
  }, [matches]);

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
      <View style={styles.banner}>
        <View style={styles.bannerRow}>
          <Ionicons name="git-network-outline" size={20} color="#D4FF00" />
          <Text style={styles.bannerTitle}>Bracket Turnamen</Text>
        </View>
        <Text style={styles.bannerSub}>
          Bagan pertandingan PIALA REKTOR disusun otomatis berdasarkan babak dari database Supabase.
        </Text>
      </View>

      {grouped.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Belum ada data bracket pertandingan. Tambahkan melalui Panel Panitia.
          </Text>
        </View>
      ) : (
        grouped.map(([babak, list]) => (
          <View key={babak} style={styles.roundBlock}>
            <View style={styles.roundHeader}>
              <Text style={styles.roundTitle}>{babak}</Text>
              <Text style={styles.roundCount}>{list.length} laga</Text>
            </View>

            {list.map((m) => {
              const winA = m.status === 'Selesai' && m.skor_a > m.skor_b;
              const winB = m.status === 'Selesai' && m.skor_b > m.skor_a;

              return (
                <View key={m.id} style={styles.bracketNode}>
                  <View style={styles.nodeMeta}>
                    <Text style={styles.nodeCabor}>{m.cabor}</Text>
                    <Text
                      style={[
                        styles.nodeStatus,
                        m.status === 'LIVE' && { color: '#F87171' },
                        m.status === 'Selesai' && { color: '#86EFAC' },
                      ]}
                    >
                      {m.status}
                    </Text>
                  </View>

                  <View style={[styles.teamRow, winA && styles.winnerRow]}>
                    <Text style={[styles.teamText, winA && styles.winnerText]}>
                      {m.tim_a}
                    </Text>
                    <Text style={[styles.scoreText, winA && styles.winnerText]}>
                      {m.skor_a}
                    </Text>
                  </View>

                  <View style={styles.nodeDivider} />

                  <View style={[styles.teamRow, winB && styles.winnerRow]}>
                    <Text style={[styles.teamText, winB && styles.winnerText]}>
                      {m.tim_b}
                    </Text>
                    <Text style={[styles.scoreText, winB && styles.winnerText]}>
                      {m.skor_b}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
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
    paddingBottom: 28,
  },
  banner: {
    backgroundColor: '#151B26',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 16,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  bannerSub: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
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
    textAlign: 'center',
  },
  roundBlock: {
    marginBottom: 18,
  },
  roundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  roundTitle: {
    color: '#D4FF00',
    fontSize: 15,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  roundCount: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  bracketNode: {
    backgroundColor: '#151B26',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#232B3A',
    marginBottom: 10,
    overflow: 'hidden',
  },
  nodeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#101520',
    borderBottomWidth: 1,
    borderBottomColor: '#232B3A',
  },
  nodeCabor: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  nodeStatus: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '800',
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  winnerRow: {
    backgroundColor: 'rgba(212, 255, 0, 0.08)',
  },
  teamText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  winnerText: {
    color: '#D4FF00',
  },
  nodeDivider: {
    height: 1,
    backgroundColor: '#232B3A',
  },
});
