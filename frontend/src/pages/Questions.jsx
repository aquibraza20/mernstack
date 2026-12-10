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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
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
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Add,
  Delete,
  Edit,
  History,
  Info,
  Search,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';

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

const Questions = () => {
  const location = useLocation();

  const [questions, setQuestions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [subjectFilter, setSubjectFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [marks, setMarks] = useState(5);
  const [difficulty, setDifficulty] = useState('medium');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [bloomTaxonomy, setBloomTaxonomy] = useState('understand');
  const [type, setType] = useState('short');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [explanation, setExplanation] = useState('');
  const [modalError, setModalError] = useState('');

  const [openHistory, setOpenHistory] = useState(false);
  const [historyVersions, setHistoryVersions] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [qRes, subRes, topRes] = await Promise.all([
        api.get('/questions'),
        api.get('/admin/subjects'),
        api.get('/admin/topics'),
      ]);
      setQuestions(qRes.data);
      setSubjects(subRes.data);
      setTopics(topRes.data);
    } catch {
      setError('Error loading Question Bank.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = (subs = subjects, tops = topics) => {
    setTitle('');
    setDescription('');
    setMarks(5);
    setDifficulty('medium');
    const firstSubId = subs[0]?._id || '';
    setSubject(firstSubId);
    setBloomTaxonomy('understand');
    setType('short');
    setOptions(['', '', '', '']);
    setCorrectAnswer('');
    setExplanation('');
    const relatedTopics = tops.filter((t) => t.subject?._id === firstSubId);
    setTopic(relatedTopics[0]?._id || '');
    setModalError('');
  };

  useEffect(() => {
    if (
      location.pathname === '/questions/add' &&
      !loading &&
      subjects.length > 0
    ) {
      setIsEditMode(false);
      setEditingId(null);
      resetForm(subjects, topics);
      setOpenModal(true);
    }
  }, [location.pathname, loading, subjects, topics]);

  const filteredTopicsForSubject = topics.filter(
    (t) => t.subject?._id === subject
  );

  const filteredQuestions = questions.filter((q) => {
    const matchSubject = !subjectFilter || q.subject?._id === subjectFilter;
    const matchDifficulty =
      !difficultyFilter || q.difficulty === difficultyFilter;
    const matchType = !typeFilter || q.type === typeFilter;
    const matchSearch =
      !searchQuery ||
      q.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchDifficulty && matchType && matchSearch;
  });

  const handleOpenCreate = () => {
    setIsEditMode(false);
    setEditingId(null);
    resetForm();
    setOpenModal(true);
  };

  const handleOpenEdit = (q) => {
    setIsEditMode(true);
    setEditingId(q._id);
    setTitle(q.title);
    setDescription(q.description || '');
    setMarks(q.marks);
    setDifficulty(q.difficulty);
    setSubject(q.subject?._id || '');
    setTopic(q.topic?._id || '');
    setBloomTaxonomy(q.bloomTaxonomy);
    setType(q.type);
    setOptions(q.options?.length > 0 ? [...q.options] : ['', '', '', '']);
    setCorrectAnswer(q.correctAnswer || '');
    setExplanation(q.explanation || '');
    setModalError('');
    setOpenModal(true);
  };

  const handleSaveQuestion = async (event) => {
    event.preventDefault();
    setModalError('');

    const payload = {
      title,
      description,
      marks: parseInt(marks, 10),
      difficulty,
      topic,
      subject,
      bloomTaxonomy,
      type,
      options: type === 'mcq' ? options : [],
      correctAnswer,
      explanation,
    };

    try {
      if (isEditMode) {
        await api.put(`/questions/${editingId}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      setOpenModal(false);
      fetchData();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error saving question');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchData();
    } catch {
      setError('Error deleting question');
    }
  };

  const handleOpenHistory = (q) => {
    setHistoryVersions(q.versions || []);
    setOpenHistory(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
        mb={3.5}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Question Bank
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage, filter, and review all academic questions in the central
            repository.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
        >
          Create Question
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                placeholder="Search question titles..."
                size="small"
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Search fontSize="small" color="action" sx={{ mr: 1 }} />
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={2.5}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
              >
                <MenuItem value="">All Subjects</MenuItem>
                {subjects.map((s) => (
                  <MenuItem key={s._id} value={s._id}>
                    {s.name}
                  </MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <MenuItem value="">All Difficulties</MenuItem>
                <MenuItem value="easy">Easy</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="hard">Hard</MenuItem>
              </Select>
            </Grid>
            <Grid item xs={12} sm={2}>
              <Select
                size="small"
                fullWidth
                displayEmpty
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="mcq">MCQ</MenuItem>
                <MenuItem value="true_false">True/False</MenuItem>
                <MenuItem value="short">Short Answer</MenuItem>
                <MenuItem value="long">Long Answer</MenuItem>
                <MenuItem value="case_study">Case Study</MenuItem>
                <MenuItem value="programming">Programming</MenuItem>
              </Select>
            </Grid>
            <Grid item xs={12} sm={1.5}>
              <Button
                variant="outlined"
                color="secondary"
                fullWidth
                onClick={() => {
                  setSubjectFilter('');
                  setDifficultyFilter('');
                  setTypeFilter('');
                  setSearchQuery('');
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading ? (
        <Box display="flex" justifyContent="center" py={10}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                {[
                  'Question Title',
                  'Subject',
                  'Topic',
                  'Type',
                  'Marks',
                  'Difficulty',
                  "Bloom's",
                  'Status',
                  'Actions',
                ].map((col) => (
                  <TableCell
                    key={col}
                    sx={{ fontWeight: 700, fontSize: '0.8rem' }}
                    align={col === 'Actions' ? 'center' : 'left'}
                  >
                    {col}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((q) => (
                  <TableRow key={q._id} hover>
                    <TableCell
                      sx={{
                        fontWeight: 500,
                        maxWidth: 280,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontSize: '0.83rem',
                      }}
                    >
                      {q.title}
                      {q.feedback && q.status === 'rejected' && (
                        <Tooltip title={`HOD Feedback: ${q.feedback}`}>
                          <IconButton
                            size="small"
                            color="error"
                            sx={{ ml: 0.5, p: 0.3 }}
                          >
                            <Info fontSize="inherit" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>
                      {q.subject?.code}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>
                      {q.topic?.name || 'N/A'}
                    </TableCell>
                    <TableCell
                      sx={{
                        textTransform: 'uppercase',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                      }}
                    >
                      {q.type.replace('_', '/')}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{q.marks}</TableCell>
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
                    <TableCell
                      sx={{ textTransform: 'capitalize', fontSize: '0.8rem' }}
                    >
                      {q.bloomTaxonomy}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={q.status}
                        size="small"
                        color={STATUS_COLORS[q.status]}
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          textTransform: 'capitalize',
                          height: 20,
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleOpenEdit(q)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        {q.versions?.length > 0 && (
                          <IconButton
                            size="small"
                            color="info"
                            onClick={() => handleOpenHistory(q)}
                          >
                            <History fontSize="small" />
                          </IconButton>
                        )}
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(q._id)}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={9}
                    align="center"
                    sx={{ py: 6, color: 'text.secondary' }}
                  >
                    No questions match the current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        maxWidth="md"
        fullWidth
      >
        <form onSubmit={handleSaveQuestion}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            {isEditMode ? 'Edit Question' : 'Create New Question'}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2.5} pt={1}>
              {modalError && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {modalError}
                </Alert>
              )}
              <TextField
                label="Question Title / Statement"
                fullWidth
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <TextField
                label="Description / Context (Optional)"
                fullWidth
                multiline
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                  >
                    Subject
                  </Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={subject}
                    onChange={(e) => {
                      const nextSub = e.target.value;
                      setSubject(nextSub);
                      const matched = topics.filter(
                        (t) => t.subject?._id === nextSub
                      );
                      setTopic(matched.length ? matched[0]._id : '');
                    }}
                  >
                    {subjects.map((s) => (
                      <MenuItem key={s._id} value={s._id}>
                        {s.name}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                  >
                    Topic
                  </Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={!subject}
                  >
                    {filteredTopicsForSubject.map((t) => (
                      <MenuItem key={t._id} value={t._id}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                  >
                    Question Type
                  </Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <MenuItem value="mcq">MCQ</MenuItem>
                    <MenuItem value="true_false">True / False</MenuItem>
                    <MenuItem value="short">Short Answer</MenuItem>
                    <MenuItem value="long">Long Answer</MenuItem>
                    <MenuItem value="case_study">Case Study</MenuItem>
                    <MenuItem value="programming">Programming</MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                  >
                    Difficulty Level
                  </Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <MenuItem value="easy">Easy</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="hard">Hard</MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                  >
                    Bloom&apos;s Taxonomy
                  </Typography>
                  <Select
                    size="small"
                    fullWidth
                    value={bloomTaxonomy}
                    onChange={(e) => setBloomTaxonomy(e.target.value)}
                  >
                    {[
                      'remember',
                      'understand',
                      'apply',
                      'analyze',
                      'evaluate',
                      'create',
                    ].map((lvl) => (
                      <MenuItem
                        key={lvl}
                        value={lvl}
                        sx={{ textTransform: 'capitalize' }}
                      >
                        {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <TextField
                    label="Marks"
                    type="number"
                    size="small"
                    fullWidth
                    required
                    value={marks}
                    onChange={(e) => setMarks(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={9}>
                  <TextField
                    label="Correct Answer / Key"
                    size="small"
                    fullWidth
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                  />
                </Grid>
              </Grid>

              {type === 'mcq' && (
                <Box border="1px dashed #cbd5e1" p={2} borderRadius={2}>
                  <Typography variant="subtitle2" fontWeight={700} mb={1.5}>
                    MCQ Options
                  </Typography>
                  <Grid container spacing={2}>
                    {options.map((opt, idx) => (
                      <Grid item xs={6} key={idx}>
                        <TextField
                          label={`Option ${String.fromCharCode(65 + idx)}`}
                          size="small"
                          fullWidth
                          value={opt}
                          onChange={(e) => {
                            const next = [...options];
                            next[idx] = e.target.value;
                            setOptions(next);
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              <TextField
                label="Explanation / Model Answer Notes"
                fullWidth
                multiline
                rows={2}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {isEditMode ? 'Save Changes' : 'Submit for Approval'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={openHistory}
        onClose={() => setOpenHistory(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Version Control History
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} pt={1}>
            {historyVersions.length > 0 ? (
              historyVersions.map((ver, idx) => (
                <Box
                  key={idx}
                  p={2}
                  border="1px solid #e2e8f0"
                  borderRadius={2}
                  bgcolor="#fafafa"
                >
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography
                      variant="subtitle2"
                      color="primary.main"
                      fontWeight={700}
                    >
                      Version {idx + 1}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(ver.updatedAt).toLocaleString()}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600} mb={0.5}>
                    {ver.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {ver.type?.toUpperCase()} • {ver.marks} Marks •{' '}
                    {ver.difficulty}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                py={2}
              >
                No previous edits. This is the original version.
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenHistory(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};

export default Questions;
