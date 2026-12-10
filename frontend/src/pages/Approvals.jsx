import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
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
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CheckCircle, History, ThumbDown, ThumbUp } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';

const DIFFICULTY_COLORS = {
  easy: '#10b981',
  medium: '#f59e0b',
  hard: '#ef4444',
};

const Approvals = () => {
  const location = useLocation();
  const statusMode = location.pathname.endsWith('/approved')
    ? 'approved'
    : location.pathname.endsWith('/rejected')
    ? 'rejected'
    : 'pending';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [feedbackMap, setFeedbackMap] = useState({});

  const fetchApprovals = async () => {
    try {
      setLoading(true);
      const [qRes, subRes] = await Promise.all([
        api.get('/questions', { params: { status: statusMode } }),
        api.get('/admin/subjects'),
      ]);
      setQuestions(qRes.data);
      setSubjects(subRes.data);
    } catch {
      setError('Error loading approval queue. Please check your permissions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, [statusMode]);

  const handleApprove = async (id) => {
    try {
      await api.post(`/questions/${id}/moderate`, { status: 'approved' });
      setSuccess('Question approved successfully.');
      setTimeout(() => setSuccess(''), 3000);
      fetchApprovals();
    } catch (err) {
      setError(err.response?.data?.message || 'Error approving question.');
    }
  };

  const handleReject = async (id) => {
    const feedback = feedbackMap[id] || '';
    if (!feedback.trim()) {
      setError('Please provide rejection feedback.');
      return;
    }

    try {
      await api.post(`/questions/${id}/moderate`, {
        status: 'rejected',
        feedback,
      });
      setSuccess('Question rejected with feedback.');
      setTimeout(() => setSuccess(''), 3000);
      fetchApprovals();
    } catch (err) {
      setError(err.response?.data?.message || 'Error rejecting question.');
    }
  };

  const filteredQuestions = subjectFilter
    ? questions.filter((q) => q.subject?._id === subjectFilter)
    : questions;

  const headingTitle =
    statusMode === 'approved'
      ? 'Approved Questions'
      : statusMode === 'rejected'
      ? 'Rejected Questions'
      : 'Approval Queue';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          {headingTitle}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Review faculty-submitted questions and approve or reject them with
          detailed feedback.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          onClose={() => setError('')}
          sx={{ mb: 2, borderRadius: 2 }}
        >
          {error}
        </Alert>
      )}
      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess('')}
          sx={{ mb: 2, borderRadius: 2 }}
        >
          {success}
        </Alert>
      )}

      <Grid container spacing={2.5} mb={3.5}>
        {[
          {
            label:
              statusMode === 'approved'
                ? 'Total Approved'
                : statusMode === 'rejected'
                ? 'Total Rejected'
                : 'Total Pending',
            value: questions.length,
            color:
              statusMode === 'approved'
                ? '#10b981'
                : statusMode === 'rejected'
                ? '#ef4444'
                : '#f59e0b',
            subtitle:
              statusMode === 'pending' ? 'Awaiting review' : 'Filtered view',
          },
          {
            label: 'Easy',
            value: questions.filter((q) => q.difficulty === 'easy').length,
            color: '#10b981',
            subtitle: 'Low complexity',
          },
          {
            label: 'Medium',
            value: questions.filter((q) => q.difficulty === 'medium').length,
            color: '#3b82f6',
            subtitle: 'Mid complexity',
          },
          {
            label: 'Hard',
            value: questions.filter((q) => q.difficulty === 'hard').length,
            color: '#ef4444',
            subtitle: 'High complexity',
          },
        ].map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.label}>
            <Card
              sx={{
                borderLeft: `4px solid ${card.color}`,
                height: '100%',
                transition: 'all 0.2s',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Typography
                  variant="h3"
                  fontWeight={800}
                  sx={{ color: card.color, lineHeight: 1 }}
                >
                  {card.value}
                </Typography>
                <Typography variant="subtitle2" fontWeight={700} mt={0.5}>
                  {card.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {card.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              >
                <MenuItem value="">All Subjects</MenuItem>
                {subjects.map((sub) => (
                  <MenuItem key={sub._id} value={sub._id}>
                    {sub.name} ({sub.code})
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setSubjectFilter('')}
              >
                Show All
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={3}>
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => (
              <motion.div
                key={q._id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card>
                  <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="flex-start"
                      mb={1.5}
                      gap={2}
                    >
                      <Box
                        display="flex"
                        alignItems="center"
                        gap={1.5}
                        flexWrap="wrap"
                      >
                        <Typography variant="subtitle1" fontWeight={700}>
                          {q.title}
                        </Typography>
                        <Chip
                          label={q.type.replace('_', '/').toUpperCase()}
                          size="small"
                          color="primary"
                          sx={{ fontSize: '0.68rem', fontWeight: 700, height: 20 }}
                        />
                        <Chip
                          label={q.difficulty}
                          size="small"
                          sx={{
                            bgcolor: `${DIFFICULTY_COLORS[q.difficulty]}20`,
                            color: DIFFICULTY_COLORS[q.difficulty],
                            fontWeight: 700,
                            textTransform: 'capitalize',
                            fontSize: '0.68rem',
                            height: 20,
                          }}
                        />
                        <Chip
                          label={`${q.marks} Marks`}
                          size="small"
                          color="secondary"
                          sx={{ fontSize: '0.68rem', fontWeight: 700, height: 20 }}
                        />
                        <Chip
                          label={q.bloomTaxonomy}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontSize: '0.68rem',
                            textTransform: 'capitalize',
                            height: 20,
                          }}
                        />
                      </Box>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                        whiteSpace="nowrap"
                      >
                        by {q.createdBy?.name} — {q.subject?.name} (
                        {q.subject?.code})
                      </Typography>
                    </Box>

                    {q.description && (
                      <Typography variant="body2" color="text.secondary" mb={1.5}>
                        {q.description}
                      </Typography>
                    )}

                    {q.options?.length > 0 && (
                      <Box mb={1.5}>
                        <Grid container spacing={1}>
                          {q.options.map((opt, idx) => (
                            <Grid item xs={6} key={idx}>
                              <Box
                                p={1}
                                border="1px solid #e2e8f0"
                                borderRadius={1.5}
                                bgcolor={
                                  q.correctAnswer === opt ? '#ecfdf5' : '#fafafa'
                                }
                              >
                                <Typography
                                  variant="caption"
                                  fontWeight={600}
                                  sx={{
                                    color:
                                      q.correctAnswer === opt
                                        ? 'success.main'
                                        : 'text.primary',
                                  }}
                                >
                                  {String.fromCharCode(65 + idx)}. {opt}{' '}
                                  {q.correctAnswer === opt && '✓'}
                                </Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                    )}

                    {q.correctAnswer && q.type !== 'mcq' && (
                      <Box
                        p={1.5}
                        borderRadius={2}
                        bgcolor="#ecfdf5"
                        mb={1.5}
                        border="1px solid #d1fae5"
                      >
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          color="success.main"
                        >
                          EXPECTED ANSWER:{' '}
                        </Typography>
                        <Typography variant="caption" color="text.primary">
                          {q.correctAnswer}
                        </Typography>
                      </Box>
                    )}

                    {q.feedback && statusMode === 'rejected' && (
                      <Alert severity="error" sx={{ mb: 1.5, borderRadius: 2 }}>
                        Rejection Feedback: {q.feedback}
                      </Alert>
                    )}

                    {q.versions?.length > 0 && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={1.5}>
                        <History fontSize="small" color="action" />
                        <Typography variant="caption" color="text.secondary">
                          {q.versions.length} previous revision(s)
                        </Typography>
                      </Box>
                    )}

                    {statusMode === 'pending' && (
                      <>
                        <Divider sx={{ my: 2 }} />
                        <Box>
                          <TextField
                            size="small"
                            fullWidth
                            placeholder="Provide rejection feedback (required to reject)..."
                            value={feedbackMap[q._id] || ''}
                            onChange={(e) =>
                              setFeedbackMap((prev) => ({
                                ...prev,
                                [q._id]: e.target.value,
                              }))
                            }
                            multiline
                            rows={2}
                          />
                          <Stack
                            direction="row"
                            spacing={1.5}
                            mt={2}
                            justifyContent="flex-end"
                          >
                            <Button
                              variant="outlined"
                              color="error"
                              startIcon={<ThumbDown />}
                              onClick={() => handleReject(q._id)}
                            >
                              Reject
                            </Button>
                            <Button
                              variant="contained"
                              color="success"
                              startIcon={<ThumbUp />}
                              onClick={() => handleApprove(q._id)}
                            >
                              Approve
                            </Button>
                          </Stack>
                        </Box>
                      </>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))
          ) : (
            <Box
              py={8}
              textAlign="center"
              border="2px dashed #e2e8f0"
              borderRadius={3}
            >
              <CheckCircle sx={{ fontSize: 56, color: 'success.main', mb: 2 }} />
              <Typography variant="h6" fontWeight={700} color="text.secondary">
                All Clear!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                No {statusMode} questions right now.
              </Typography>
            </Box>
          )}
        </Stack>
      )}
    </motion.div>
  );
};

export default Approvals;
