
'use client';

import { useEffect, useState } from 'react';
import { GlassmorphismCard } from '@/components/ui/glassmorphism-card';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { ReconciliationMatch } from '@/lib/types';
import { TrendingUp, TrendingDown, CheckCircle, AlertTriangle, BarChart3, DollarSign } from 'lucide-react';

interface ReconciliationSummaryProps {
  totalBankTransactions: number;
  totalLedgerTransactions: number;
  matches: ReconciliationMatch[];
}

export function ReconciliationSummary({
  totalBankTransactions,
  totalLedgerTransactions,
  matches
}: ReconciliationSummaryProps) {
  const [summaryStats, setSummaryStats] = useState({
    matchingRate: 0,
    totalAmountDifference: 0,
    averageConfidence: 0,
    highConfidenceMatches: 0,
    mediumConfidenceMatches: 0,
    lowConfidenceMatches: 0
  });

  useEffect(() => {
    if (matches.length === 0) {
      setSummaryStats({
        matchingRate: 0,
        totalAmountDifference: 0,
        averageConfidence: 0,
        highConfidenceMatches: 0,
        mediumConfidenceMatches: 0,
        lowConfidenceMatches: 0
      });
      return;
    }

    const totalTransactions = Math.max(totalBankTransactions, totalLedgerTransactions);
    const matchingRate = (matches.length / totalTransactions) * 100;
    
    const totalAmountDifference = matches.reduce((sum, match) => 
      sum + (match.amountDifference || 0), 0
    );
    
    const averageConfidence = matches.reduce((sum, match) => 
      sum + match.confidenceScore, 0
    ) / matches.length;

    const confidenceCounts = matches.reduce((acc, match) => {
      if (match.confidenceScore >= 0.9) acc.high++;
      else if (match.confidenceScore >= 0.7) acc.medium++;
      else acc.low++;
      return acc;
    }, { high: 0, medium: 0, low: 0 });

    setSummaryStats({
      matchingRate,
      totalAmountDifference,
      averageConfidence: averageConfidence * 100,
      highConfidenceMatches: confidenceCounts.high,
      mediumConfidenceMatches: confidenceCounts.medium,
      lowConfidenceMatches: confidenceCounts.low
    });
  }, [matches, totalBankTransactions, totalLedgerTransactions]);

  const getMatchingRateStatus = () => {
    if (summaryStats.matchingRate >= 85) return { color: 'text-green-600', icon: TrendingUp };
    if (summaryStats.matchingRate >= 70) return { color: 'text-yellow-600', icon: BarChart3 };
    return { color: 'text-red-600', icon: TrendingDown };
  };

  const matchingStatus = getMatchingRateStatus();
  const MatchingIcon = matchingStatus.icon;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Overall Matching Rate */}
      <GlassmorphismCard hover className="text-center">
        <div className="flex items-center justify-center mb-3">
          <MatchingIcon className={`w-8 h-8 ${matchingStatus.color}`} />
        </div>
        <div className={`text-3xl font-bold mb-2 ${matchingStatus.color}`}>
          <AnimatedCounter value={summaryStats.matchingRate} decimals={1} suffix="%" />
        </div>
        <p className="text-gray-600 font-medium">Matching Rate</p>
        <p className="text-xs text-gray-500 mt-1">
          {matches.length} of {Math.max(totalBankTransactions, totalLedgerTransactions)} matched
        </p>
      </GlassmorphismCard>

      {/* Average Confidence */}
      <GlassmorphismCard hover className="text-center">
        <div className="flex items-center justify-center mb-3">
          <CheckCircle className="w-8 h-8 text-blue-600" />
        </div>
        <div className="text-3xl font-bold text-blue-600 mb-2">
          <AnimatedCounter value={summaryStats.averageConfidence} decimals={1} suffix="%" />
        </div>
        <p className="text-gray-600 font-medium">Avg Confidence</p>
        <p className="text-xs text-gray-500 mt-1">
          Across {matches.length} matches
        </p>
      </GlassmorphismCard>

      {/* Total Amount Difference */}
      <GlassmorphismCard hover className="text-center">
        <div className="flex items-center justify-center mb-3">
          <DollarSign className={`w-8 h-8 ${summaryStats.totalAmountDifference > 100 ? 'text-red-600' : 'text-green-600'}`} />
        </div>
        <div className={`text-3xl font-bold mb-2 ${summaryStats.totalAmountDifference > 100 ? 'text-red-600' : 'text-green-600'}`}>
          €<AnimatedCounter value={summaryStats.totalAmountDifference} decimals={2} />
        </div>
        <p className="text-gray-600 font-medium">Total Difference</p>
        <p className="text-xs text-gray-500 mt-1">
          Sum of amount differences
        </p>
      </GlassmorphismCard>

      {/* Unmatched Transactions */}
      <GlassmorphismCard hover className="text-center">
        <div className="flex items-center justify-center mb-3">
          <AlertTriangle className="w-8 h-8 text-yellow-600" />
        </div>
        <div className="text-3xl font-bold text-yellow-600 mb-2">
          <AnimatedCounter 
            value={totalBankTransactions + totalLedgerTransactions - (matches.length * 2)} 
          />
        </div>
        <p className="text-gray-600 font-medium">Unmatched</p>
        <p className="text-xs text-gray-500 mt-1">
          Require manual review
        </p>
      </GlassmorphismCard>

      {/* Detailed Breakdown */}
      <GlassmorphismCard className="lg:col-span-2">
        <h3 className="text-lg font-semibold mb-4">Match Quality Breakdown</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-gray-700">High Confidence (90%+)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-green-600">
                <AnimatedCounter value={summaryStats.highConfidenceMatches} />
              </span>
              <span className="text-sm text-gray-500">matches</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <span className="text-gray-700">Medium Confidence (70-90%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-yellow-600">
                <AnimatedCounter value={summaryStats.mediumConfidenceMatches} />
              </span>
              <span className="text-sm text-gray-500">matches</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span className="text-gray-700">Low Confidence (&lt;70%)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-red-600">
                <AnimatedCounter value={summaryStats.lowConfidenceMatches} />
              </span>
              <span className="text-sm text-gray-500">matches</span>
            </div>
          </div>
        </div>
      </GlassmorphismCard>

      {/* Transaction Overview */}
      <GlassmorphismCard className="lg:col-span-2">
        <h3 className="text-lg font-semibold mb-4">Transaction Overview</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-white/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              <AnimatedCounter value={totalBankTransactions} />
            </div>
            <p className="text-sm text-gray-600">Bank Transactions</p>
          </div>
          
          <div className="text-center p-4 bg-white/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              <AnimatedCounter value={totalLedgerTransactions} />
            </div>
            <p className="text-sm text-gray-600">Ledger Transactions</p>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex justify-between items-center">
            <span className="text-gray-700">Reconciliation Progress</span>
            <span className="font-semibold">
              {matches.length} / {Math.max(totalBankTransactions, totalLedgerTransactions)} 
              ({summaryStats.matchingRate.toFixed(1)}%)
            </span>
          </div>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${summaryStats.matchingRate}%` }}
            ></div>
          </div>
        </div>
      </GlassmorphismCard>
    </div>
  );
}
