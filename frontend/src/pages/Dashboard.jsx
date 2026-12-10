import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  AddCircleOutline,
  CheckCircle,
  Description,
  FileDownload,
  FolderCopy,
  HelpOutline,
  HourglassEmpty,
  School,
  TrendingUp,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import api, { API_BASE_URL } from '../services/api';

const DIFFICULTY_COLORS = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444',
};

const STATUS_COLORS = {
  approved: 'success',
  pending: 'warning',
  rejected: 'error',
};

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

const DEFAULT_SECTIONS = [
  {
    sectionName: 'Section A',
    questionType: 'mcq',
    count: 10,
    marksPerQuestion: 2,
    difficultyMix: 'Easy 60%',
  },
  {
    sectionName: 'Section B',
    questionType: 'short',
    count: 5,
    marksPerQuestion: 5,
    difficultyMix: 'Medium 60%',
  },
  {
    sectionName: 'Section C',
    questionType: 'long',
    count: 2,
    marksPerQuestion: 15,
    difficultyMix: 'Hard 60%',
  },
  {
    sectionName: 'Section D',
    questionType: 'case_study',
    count: 1,
    marksPerQuestion: 20,
    difficultyMix: 'Mixed',
  },
];

const StatCard = ({ title, value, subtitle, icon, color }) => (
  <Card
    sx={{
      borderLeft: `4px solid ${color}`,
      height: '100%',
      transition: 'all 0.25s ease',
      '&:hover': {
        transform: 'translateY(-3px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
      },
    }}
  >
    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
        <Typography
          variant="caption"
          fontWeight={700}
          color="text.secondary"
          sx={{
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            fontSize: '0.7rem',
          }}
        >
          {title}
        </Typography>
        <Box
          sx={{
            color,
            opacity: 0.9,
            display: 'flex',
            alignItems: 'center',
            bgcolor: `${color}15`,
            p: 0.8,
            borderRadius: 1.5,
          }}
        >
          {icon}
        </Box>
      </Box>
      <Typography variant="h4" fontWeight={800} sx={{ my: 0.8, lineHeight: 1 }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </Typography>
      <Typography variant="caption" color="text.secondary" fontWeight={500}>
        {subtitle}
      </Typography>
    </CardContent>
  </Card>
);

const WorkflowStep = ({ label, description, done, active }) => (
  <Box
    display="flex"
    flexDirection="column"
    alignItems="center"
    textAlign="center"
    sx={{ minWidth: 70 }}
  >
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        bgcolor: done ? 'success.main' : active ? 'warning.main' : '#e2e8f0',
        color: done || active ? 'white' : 'text.secondary',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        boxShadow: active ? '0 0 14px rgba(245,158,11,0.5)' : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      {done ? <CheckCircle fontSize="small" /> : '•'}
    </Box>
    <Typography variant="caption" fontWeight={700} mt={1} sx={{ fontSize: '0.7rem' }}>
      {label}
    </Typography>
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ fontSize: '0.6rem' }}
    >
      {description}
    </Typography>
  </Box>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subjects, setSubjects] = useState([]);

  const [subjectId, setSubjectId] = useState('');
  const [examType, setExamType] = useState('End Semester Exam');
  const [totalMarks, setTotalMarks] = useState(100);
  const [duration, setDuration] = useState(180);
  const [numSets, setNumSets] = useState(4);
  const [generating, setGenerating] = useState(false);
  const [generatedPaper, setGeneratedPaper] = useState(null);
  const [selectedSetIdx, setSelectedSetIdx] = useState(0);
  const [genError, setGenError] = useState('');

  const loadDashboard = async () => {
    try {
      const [statsRes, subjectsRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/admin/subjects'),
      ]);
      setStats(statsRes.data);
      setSubjects(subjectsRes.data);
      if (subjectsRes.data.length > 0) {
        setSubjectId((prev) => prev || subjectsRes.data[0]._id);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard data. Is the backend server running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleGeneratePaper = async () => {
    if (!subjectId) return;
    setGenerating(true);
    setGenError('');
    setGeneratedPaper(null);

    try {
      const res = await api.post('/papers/generate', {
        subjectId,
        examType,
        totalMarks: parseInt(totalMarks, 10),
        duration: parseInt(duration, 10),
        sections: DEFAULT_SECTIONS,
        numSets,
      });
      setGeneratedPaper(res.data);
      setSelectedSetIdx(0);
      loadDashboard();
    } catch (err) {
      setGenError(err.response?.data?.message || 'Error generating paper');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPdf = (paperId, setIdx, isKey = false) => {
    const token = localStorage.getItem('token');
    const url = `${API_BASE_URL}/papers/${paperId}/download/${setIdx}${
      isKey ? '?key=true' : ''
    }`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const objectUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = `paper_set_${setIdx}${isKey ? '_key' : ''}.pdf`;
        a.click();
      });
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress size={64} />
      </Box>
    );
  }

  const difficultyData = stats
    ? [
        {
          name: 'Easy',
          value: stats.difficultyDistribution.easy,
          color: DIFFICULTY_COLORS.easy,
        },
        {
          name: 'Medium',
          value: stats.difficultyDistribution.medium,
          color: DIFFICULTY_COLORS.medium,
        },
        {
          name: 'Hard',
          value: stats.difficultyDistribution.hard,
          color: DIFFICULTY_COLORS.hard,
        },
      ].filter((d) => d.value > 0)
    : [];

  const typeData = stats
    ? Object.entries(stats.typeDistribution).map(([key, value]) => ({
        name: key.replace('_', '/').toUpperCase(),
        value,
      }))
    : [];

  const bloomData = stats
    ? [
        { name: 'Remember', count: stats.bloomDistribution.remember },
        { name: 'Understand', count: stats.bloomDistribution.understand },
        { name: 'Apply', count: stats.bloomDistribution.apply },
        { name: 'Analyze', count: stats.bloomDistribution.analyze },
        { name: 'Evaluate', count: stats.bloomDistribution.evaluate },
        { name: 'Create', count: stats.bloomDistribution.create },
      ]
    : [];

  const summaryCards = [
    {
      title: 'Total Questions',
      value: stats?.counters?.totalQuestions || 0,
      subtitle: 'In question bank',
      icon: <HelpOutline fontSize="small" />,
      color: '#6366f1',
    },
    {
      title: 'Approved Questions',
      value: stats?.counters?.approvedQuestions || 0,
      subtitle: `${stats?.counters?.approvalRate || 0}% approval rate`,
      icon: <CheckCircle fontSize="small" />,
      color: '#10b981',
    },
    {
      title: 'Pending Approvals',
      value: stats?.approvalWorkflow?.pendingApprovals || 0,
      subtitle: 'Awaiting HOD review',
      icon: <HourglassEmpty fontSize="small" />,
      color: '#f59e0b',
    },
    {
      title: 'Question Papers',
      value: stats?.counters?.totalPapers || 0,
      subtitle: 'Generated so far',
      icon: <FolderCopy fontSize="small" />,
      color: '#ec4899',
    },
    {
      title: 'Subjects',
      value: stats?.counters?.totalSubjects || 0,
      subtitle: 'Across all departments',
      icon: <School fontSize="small" />,
      color: '#3b82f6',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <Box
        mb={3}
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back, <strong>{user?.name}</strong>. Here&apos;s your question
            bank overview.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddCircleOutline />}
          onClick={() => navigate('/questions')}
        >
          Add Question
        </Button>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2.5} mb={3.5}>
        {summaryCards.map((card) => (
          <Grid item xs={12} sm={6} md={2.4} key={card.title}>
            <StatCard {...card} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Stack spacing={3}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Recent Questions
                  </Typography>
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate('/questions')}
                  >
                    View All
                  </Button>
                </Box>
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{ border: '1px solid #e2e8f0', borderRadius: 2 }}
                >
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        {[
                          'Question',
                          'Subject',
                          'Type',
                          'Marks',
                          'Difficulty',
                          'Status',
                        ].map((col) => (
                          <TableCell
                            key={col}
                            sx={{ fontWeight: 700, fontSize: '0.8rem' }}
                          >
                            {col}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stats?.recentQuestions?.map((q) => (
                        <TableRow key={q._id} hover>
                          <TableCell
                            sx={{
                              maxWidth: 240,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontSize: '0.83rem',
                            }}
                          >
                            {q.title}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {q.subject?.code || 'N/A'}
                          </TableCell>
                          <TableCell
                            sx={{
                              textTransform: 'uppercase',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                            }}
                          >
                            {q.type}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {q.marks}
                          </TableCell>
                          <TableCell
                            sx={{
                              textTransform: 'capitalize',
                              fontWeight: 700,
                              color: DIFFICULTY_COLORS[q.difficulty],
                              fontSize: '0.8rem',
                            }}
                          >
                            {q.difficulty}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={q.status}
                              size="small"
                              color={STATUS_COLORS[q.status]}
                              sx={{
                                fontWeight: 700,
                                fontSize: '0.68rem',
                                textTransform: 'capitalize',
                                height: 20,
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                      {(!stats?.recentQuestions ||
                        stats.recentQuestions.length === 0) && (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            align="center"
                            sx={{ py: 4, color: 'text.secondary' }}
                          >
                            No questions yet. Add some to get started.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      By Difficulty
                    </Typography>
                    {difficultyData.length > 0 ? (
                      <>
                        <Box flexGrow={1}>
                          <ResponsiveContainer width="100%" height={150}>
                            <PieChart>
                              <Pie
                                data={difficultyData}
                                cx="50%"
                                cy="50%"
                                innerRadius={42}
                                outerRadius={62}
                                paddingAngle={4}
                                dataKey="value"
                              >
                                {difficultyData.map((entry, idx) => (
                                  <Cell key={idx} fill={entry.color} />
                                ))}
                              </Pie>
                              <RechartsTooltip
                                formatter={(value, name) => [value, name]}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </Box>
                        <Box display="flex" justifyContent="space-around">
                          {difficultyData.map((d) => (
                            <Box key={d.name} textAlign="center">
                              <Typography
                                variant="caption"
                                sx={{ color: d.color, fontWeight: 700 }}
                              >
                                ● {d.name}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight={800}
                                display="block"
                              >
                                {d.value}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                      </>
                    ) : (
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        flexGrow={1}
                      >
                        <Typography variant="body2" color="text.secondary">
                          No data yet
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      By Question Type
                    </Typography>
                    {typeData.length > 0 ? (
                      <>
                        <Box flexGrow={1}>
                          <ResponsiveContainer width="100%" height={150}>
                            <PieChart>
                              <Pie
                                data={typeData}
                                cx="50%"
                                cy="50%"
                                innerRadius={42}
                                outerRadius={62}
                                paddingAngle={4}
                                dataKey="value"
                              >
                                {typeData.map((_, idx) => (
                                  <Cell
                                    key={idx}
                                    fill={CHART_COLORS[idx % CHART_COLORS.length]}
                                  />
                                ))}
                              </Pie>
                              <RechartsTooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </Box>
                        <Box
                          display="flex"
                          flexWrap="wrap"
                          justifyContent="center"
                          gap={0.5}
                        >
                          {typeData.slice(0, 4).map((t, idx) => (
                            <Typography
                              key={t.name}
                              variant="caption"
                              sx={{
                                color: CHART_COLORS[idx % CHART_COLORS.length],
                                fontWeight: 600,
                                fontSize: '0.65rem',
                              }}
                            >
                              ● {t.name}({t.value})
                            </Typography>
                          ))}
                        </Box>
                      </>
                    ) : (
                      <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        flexGrow={1}
                      >
                        <Typography variant="body2" color="text.secondary">
                          No data yet
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{ height: 260 }}>
                  <CardContent
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Top Subjects
                    </Typography>
                    <Stack spacing={1.5} sx={{ flexGrow: 1, overflowY: 'auto' }}>
                      {stats?.topSubjects?.map((sub, idx) => (
                        <Box key={idx}>
                          <Box display="flex" justifyContent="space-between" mb={0.3}>
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              noWrap
                              sx={{ maxWidth: 130, fontSize: '0.75rem' }}
                            >
                              {sub.subjectName}
                            </Typography>
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              color="text.secondary"
                            >
                              {sub.count}q
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={
                              stats.counters.totalQuestions > 0
                                ? (sub.count / stats.counters.totalQuestions) * 100
                                : 0
                            }
                            sx={{
                              height: 5,
                              borderRadius: 3,
                              bgcolor: '#e2e8f0',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: CHART_COLORS[idx % CHART_COLORS.length],
                              },
                            }}
                          />
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Grid container spacing={2.5}>
              <Grid item xs={12} md={6}>
                <Card sx={{ height: 300 }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Approval Workflow
                    </Typography>
                    <Box
                      display="flex"
                      justifyContent="space-around"
                      alignItems="flex-start"
                      mt={3}
                      mb={3.5}
                    >
                      <WorkflowStep
                        label="Faculty Adds"
                        description="Draft Created"
                        done
                      />
                      <Box
                        sx={{
                          flexGrow: 1,
                          height: 2,
                          bgcolor: 'success.main',
                          alignSelf: 'flex-start',
                          mt: 2.2,
                          mx: 1,
                        }}
                      />
                      <WorkflowStep
                        label="Pending"
                        description="HOD Review"
                        active={(stats?.approvalWorkflow?.pendingApprovals || 0) > 0}
                      />
                      <Box
                        sx={{
                          flexGrow: 1,
                          height: 2,
                          bgcolor: '#e2e8f0',
                          alignSelf: 'flex-start',
                          mt: 2.2,
                          mx: 1,
                        }}
                      />
                      <WorkflowStep
                        label="Approved"
                        description="In Question Bank"
                      />
                    </Box>
                    <Divider sx={{ mb: 2 }} />
                    <Grid container spacing={1} textAlign="center">
                      {[
                        {
                          label: 'Pending Review',
                          value: stats?.approvalWorkflow?.pendingApprovals || 0,
                          color: 'warning.main',
                        },
                        {
                          label: 'Approved Today',
                          value: stats?.approvalWorkflow?.approvedToday || 0,
                          color: 'success.main',
                        },
                        {
                          label: 'Rejected Today',
                          value: stats?.approvalWorkflow?.rejectedToday || 0,
                          color: 'error.main',
                        },
                      ].map((item) => (
                        <Grid item xs={4} key={item.label}>
                          <Typography variant="h5" fontWeight={800} color={item.color}>
                            {item.value}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: '0.7rem' }}
                          >
                            {item.label}
                          </Typography>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card sx={{ height: 300 }}>
                  <CardContent
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                      Bloom&apos;s Taxonomy Distribution
                    </Typography>
                    <Box flexGrow={1}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={bloomData}
                          margin={{ top: 4, right: 4, left: -20, bottom: 20 }}
                        >
                          <XAxis
                            dataKey="name"
                            tick={{ fill: '#64748b', fontSize: 9 }}
                            interval={0}
                            angle={-30}
                            textAnchor="end"
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: '#64748b', fontSize: 10 }}
                            tickLine={false}
                          />
                          <RechartsTooltip
                            cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                          />
                          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {bloomData.map((_, idx) => (
                              <Cell
                                key={idx}
                                fill={CHART_COLORS[idx % CHART_COLORS.length]}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={2}
                >
                  <Typography variant="h6" fontWeight={700}>
                    Recent Question Papers
                  </Typography>
                  <Button
                    variant="text"
                    size="small"
                    onClick={() => navigate('/papers')}
                  >
                    View All
                  </Button>
                </Box>
                <Stack spacing={1.5}>
                  {stats?.recentPapers?.length > 0 ? (
                    stats.recentPapers.map((p) => (
                      <Box
                        key={p._id}
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        p={1.8}
                        border="1px solid #e2e8f0"
                        borderRadius={2.5}
                        sx={{
                          transition: 'all 0.2s',
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'primary.light',
                            transform: 'translateX(3px)',
                          },
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <Box
                            sx={{
                              bgcolor: 'primary.light',
                              color: 'primary.main',
                              p: 0.8,
                              borderRadius: 1.5,
                              display: 'flex',
                            }}
                          >
                            <Description fontSize="small" />
                          </Box>
                          <Box>
                            <Typography
                              variant="subtitle2"
                              fontWeight={700}
                              fontSize="0.85rem"
                            >
                              {p.subject?.name} ({p.subject?.code})
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {p.examType} • {p.duration}min •{' '}
                              {p.generatedSets?.length} Sets
                            </Typography>
                          </Box>
                        </Box>
                        <Stack direction="row" spacing={0.8}>
                          {p.generatedSets?.map((set, idx) => (
                            <Button
                              key={idx}
                              size="small"
                              variant="outlined"
                              startIcon={<FileDownload />}
                              onClick={() => handleDownloadPdf(p._id, idx)}
                              sx={{ fontSize: '0.72rem', py: 0.4, px: 1 }}
                            >
                              {set.setName}
                            </Button>
                          ))}
                        </Stack>
                      </Box>
                    ))
                  ) : (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      align="center"
                      py={3}
                    >
                      No papers generated yet. Use the generator on the right.
                    </Typography>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3} sx={{ position: { lg: 'sticky' }, top: { lg: 88 } }}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={2.5}>
                  Generate Question Paper
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                    >
                      Select Subject
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={subjectId}
                      onChange={(e) => setSubjectId(e.target.value)}
                    >
                      {subjects.map((sub) => (
                        <MenuItem key={sub._id} value={sub._id}>
                          {sub.name} ({sub.code})
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Box>
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                    >
                      Exam Type
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={examType}
                      onChange={(e) => setExamType(e.target.value)}
                    >
                      {[
                        'End Semester Exam',
                        'Mid-Term Exam',
                        'Unit Test',
                        'Mock Test',
                        'Placement Test',
                      ].map((t) => (
                        <MenuItem key={t} value={t}>
                          {t}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Grid container spacing={1.5}>
                    <Grid item xs={6}>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        display="block"
                        mb={0.5}
                      >
                        Total Marks
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        fullWidth
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        display="block"
                        mb={0.5}
                      >
                        Duration (Min)
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        fullWidth
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                      />
                    </Grid>
                  </Grid>

                  <Box>
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                    >
                      Number of Sets
                    </Typography>
                    <Select
                      size="small"
                      fullWidth
                      value={numSets}
                      onChange={(e) => setNumSets(parseInt(e.target.value, 10))}
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <MenuItem key={n} value={n}>
                          {n} Set{n > 1 ? 's' : ''}
                        </MenuItem>
                      ))}
                    </Select>
                  </Box>

                  <Box>
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      color="text.secondary"
                      display="block"
                      mb={0.5}
                    >
                      Question Distribution
                    </Typography>
                    <TableContainer
                      component={Paper}
                      elevation={0}
                      sx={{ border: '1px solid #e2e8f0', borderRadius: 1.5 }}
                    >
                      <Table size="small">
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                          <TableRow>
                            {['Section', 'Type', 'Q#', 'Marks', 'Mix'].map((h) => (
                              <TableCell
                                key={h}
                                sx={{
                                  fontSize: '0.68rem',
                                  p: '4px 6px',
                                  fontWeight: 700,
                                }}
                              >
                                {h}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {DEFAULT_SECTIONS.map((sec, idx) => (
                            <TableRow key={idx}>
                              <TableCell sx={{ fontSize: '0.72rem', p: '4px 6px' }}>
                                {sec.sectionName.split(' ')[1]}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontSize: '0.68rem',
                                  p: '4px 6px',
                                  textTransform: 'uppercase',
                                  fontWeight: 600,
                                }}
                              >
                                {sec.questionType.replace('_', '/')}
                              </TableCell>
                              <TableCell sx={{ fontSize: '0.72rem', p: '4px 6px' }}>
                                {sec.count}
                              </TableCell>
                              <TableCell sx={{ fontSize: '0.72rem', p: '4px 6px' }}>
                                {sec.marksPerQuestion}
                              </TableCell>
                              <TableCell
                                sx={{
                                  fontSize: '0.65rem',
                                  p: '4px 6px',
                                  color: 'text.secondary',
                                }}
                              >
                                {sec.difficultyMix.split(' ')[0]}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>

                  {genError && (
                    <Alert
                      severity="error"
                      sx={{ borderRadius: 2, fontSize: '0.8rem' }}
                    >
                      {genError}
                    </Alert>
                  )}

                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleGeneratePaper}
                    disabled={generating}
                    startIcon={
                      generating ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <TrendingUp />
                      )
                    }
                    sx={{ py: 1.3, borderRadius: 2 }}
                  >
                    {generating ? 'Generating...' : 'Generate Paper'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" fontWeight={700} mb={1.5}>
                  Sample Paper Preview
                </Typography>
                {generatedPaper ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Stack
                      direction="row"
                      spacing={0.8}
                      mb={2}
                      flexWrap="wrap"
                      gap={0.5}
                    >
                      {generatedPaper.generatedSets.map((set, idx) => (
                        <Chip
                          key={idx}
                          label={set.setName}
                          color={selectedSetIdx === idx ? 'primary' : 'default'}
                          onClick={() => setSelectedSetIdx(idx)}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            height: 24,
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </Stack>

                    <Box
                      p={2}
                      border="1px solid #e2e8f0"
                      borderRadius={2}
                      bgcolor="#fafafa"
                      mb={2}
                      sx={{ maxHeight: 280, overflowY: 'auto' }}
                    >
                      <Typography
                        variant="subtitle2"
                        fontWeight={800}
                        align="center"
                        sx={{ textTransform: 'uppercase', fontSize: '0.8rem' }}
                      >
                        {generatedPaper.subject?.name}
                      </Typography>
                      <Typography
                        variant="caption"
                        align="center"
                        display="block"
                        color="text.secondary"
                        mb={1.5}
                      >
                        {generatedPaper.subject?.code} — {generatedPaper.examType} |
                        Max Marks: {generatedPaper.totalMarks}
                      </Typography>

                      {generatedPaper.generatedSets[selectedSetIdx]?.questions
                        .slice(0, 4)
                        .map((q, idx) => (
                          <Box
                            key={q._id}
                            mb={1.2}
                            pb={1}
                            sx={{ borderBottom: '1px dashed #e2e8f0' }}
                          >
                            <Typography
                              variant="body2"
                              fontSize="0.78rem"
                              fontWeight={600}
                            >
                              Q{idx + 1}. {q.title}{' '}
                              <span style={{ color: '#6366f1' }}>
                                [{q.marks} M]
                              </span>
                            </Typography>
                            {q.options?.length > 0 && (
                              <Grid container spacing={0.5} mt={0.3}>
                                {q.options.map((opt, optIdx) => (
                                  <Grid item xs={6} key={optIdx}>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                      fontSize="0.7rem"
                                    >
                                      {String.fromCharCode(65 + optIdx)}. {opt}
                                    </Typography>
                                  </Grid>
                                ))}
                              </Grid>
                            )}
                          </Box>
                        ))}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontStyle="italic"
                        align="center"
                        display="block"
                      >
                        Showing first 4 of{' '}
                        {generatedPaper.generatedSets[selectedSetIdx]?.questions
                          .length}{' '}
                        questions...
                      </Typography>
                    </Box>

                    <Grid container spacing={1.5}>
                      <Grid item xs={6}>
                        <Button
                          variant="contained"
                          color="error"
                          fullWidth
                          size="small"
                          startIcon={<FileDownload fontSize="small" />}
                          onClick={() =>
                            handleDownloadPdf(
                              generatedPaper._id,
                              selectedSetIdx,
                              false
                            )
                          }
                          sx={{ fontSize: '0.75rem' }}
                        >
                          Download PDF
                        </Button>
                      </Grid>
                      <Grid item xs={6}>
                        <Button
                          variant="outlined"
                          color="success"
                          fullWidth
                          size="small"
                          startIcon={<FileDownload fontSize="small" />}
                          onClick={() =>
                            handleDownloadPdf(
                              generatedPaper._id,
                              selectedSetIdx,
                              true
                            )
                          }
                          sx={{ fontSize: '0.75rem' }}
                        >
                          Answer Key
                        </Button>
                      </Grid>
                    </Grid>
                  </motion.div>
                ) : (
                  <Box
                    py={4}
                    textAlign="center"
                    border="1px dashed #cbd5e1"
                    borderRadius={2}
                    bgcolor="#fafafa"
                  >
                    <Description
                      color="action"
                      sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontSize="0.82rem"
                    >
                      Configure settings above and click{' '}
                      <strong>Generate Paper</strong> to see a live preview here.
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </motion.div>
  );
};

export default Dashboard;
