"use client";

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API_BASE = 'http://localhost:8080';

const SentimentAnalyzer = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('analyze');

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
      fetchStats();
    }
  }, [activeTab]);

  const analyzeSentiment = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/analyze/text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          source: 'web_input'
        }),
      });

      const data = await response.json();
      setResult(data.analysis);
      setText('');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to analyze sentiment. Make sure the Go server is running on localhost:8080');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE}/history`);
      const data = await response.json();
      setHistory(data.data || []);
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/stats`);
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-50';
      case 'negative': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😔';
      default: return '😐';
    }
  };

  const chartData = history.slice(0, 10).reverse().map((item, index) => ({
    index: index + 1,
    score: item.score,
    sentiment: item.sentiment_type
  }));

  const pieData = stats ? [
    { name: 'Positive', value: stats.positive, color: '#10B981' },
    { name: 'Negative', value: stats.negative, color: '#EF4444' },
    { name: 'Neutral', value: stats.neutral, color: '#6B7280' }
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
          Sentiment Analysis Tool
        </h1>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'analyze'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Analyze
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2 rounded-md font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              History
            </button>
          </div>
        </div>

        {activeTab === 'analyze' && (
          <div className="max-w-2xl mx-auto">
            {/* Input Section */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter text to analyze:
              </label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste your text here..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <button
                onClick={analyzeSentiment}
                disabled={loading || !text.trim()}
                className="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Analyzing...' : 'Analyze Sentiment'}
              </button>
            </div>

            {/* Result Section */}
            {result && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Analysis Result</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Sentiment:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSentimentColor(result.sentiment_type)}`}>
                      {getSentimentEmoji(result.sentiment_type)} {result.sentiment_type.charAt(0).toUpperCase() + result.sentiment_type.slice(1)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Score:</span>
                    <span className="font-mono text-lg">{result.score.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Confidence:</span>
                    <span className="font-mono text-lg">{(result.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="pt-4 border-t">
                    <span className="text-sm text-gray-500">
                      Analyzed: {new Date(result.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow-md p-4">
                  <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                  <div className="text-sm text-gray-600">Total Analyses</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4">
                  <div className="text-2xl font-bold text-green-600">{stats.positive}</div>
                  <div className="text-sm text-gray-600">Positive</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4">
                  <div className="text-2xl font-bold text-red-600">{stats.negative}</div>
                  <div className="text-sm text-gray-600">Negative</div>
                </div>
                <div className="bg-white rounded-lg shadow-md p-4">
                  <div className="text-2xl font-bold text-gray-600">{stats.neutral}</div>
                  <div className="text-sm text-gray-600">Neutral</div>
                </div>
              </div>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Line Chart */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Sentiment Scores</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" />
                    <YAxis domain={[-1, 1]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="score" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Pie Chart */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Sentiment Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* History List */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Analyses</h3>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No analyses yet</p>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between mb-2">
                        <span className={`px-2 py-1 rounded text-sm ${getSentimentColor(item.sentiment_type)}`}>
                          {getSentimentEmoji(item.sentiment_type)} {item.sentiment_type}
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                        {item.text.length > 100 ? item.text.substring(0, 100) + '...' : item.text}
                      </p>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Score: {item.score.toFixed(2)}</span>
                        <span>Confidence: {(item.confidence * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SentimentAnalyzer;