import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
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
  Typography,
} from '@mui/material';
import { Add, Delete, Search } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  const [openModal, setOpenModal] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [topicsRes, subjectsRes] = await Promise.all([
        api.get('/admin/topics'),
        api.get('/admin/subjects'),
      ]);
      setTopics(topicsRes.data);
      setSubjects(subjectsRes.data);
    } catch {
      setError('Error loading topics and subjects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setTopicName('');
    setSelectedSubject(subjects[0]?._id || '');
    setModalError('');
    setOpenModal(true);
  };

  const handleCreateTopic = async (event) => {
    event.preventDefault();
    if (!topicName.trim() || !selectedSubject) return;

    setSaving(true);
    setModalError('');
    try {
      await api.post('/admin/topics', {
        name: topicName,
        subject: selectedSubject,
      });
      setOpenModal(false);
      fetchData();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Error creating topic');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTopic = async (id) => {
    if (!window.confirm('Delete this topic?')) return;
    try {
      await api.delete(`/admin/topics/${id}`);
      fetchData();
    } catch {
      setError('Error deleting topic.');
    }
  };

  const filteredTopics = topics.filter((t) => {
    const matchesSubject = !subjectFilter || t.subject?._id === subjectFilter;
    const matchesSearch =
      !search || t.name.toLowerCase().includes(search.toLowerCase());
    return matchesSubject && matchesSearch;
  });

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
            Topic Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define syllabus topics under subjects to categorize questions.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAdd}
        >
          Add Topic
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
            <Grid item xs={12} sm={5}>
              <TextField
                placeholder="Search topics..."
                size="small"
                fullWidth
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Search
                      fontSize="small"
                      sx={{ mr: 1, color: 'text.secondary' }}
                    />
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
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
            <Grid item xs={12} sm={3}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => {
                  setSearch('');
                  setSubjectFilter('');
                }}
              >
                Clear Filters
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
        <TableContainer
          component={Paper}
          sx={{ borderRadius: 3, border: '1px solid #e2e8f0' }}
        >
          <Table>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                {['Topic Name', 'Subject Code', 'Subject Name', 'Department', 'Actions'].map(
                  (col) => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 700, fontSize: '0.8rem' }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTopics.length > 0 ? (
                filteredTopics.map((t) => (
                  <TableRow key={t._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{t.name}</TableCell>
                    <TableCell>{t.subject?.code}</TableCell>
                    <TableCell>{t.subject?.name}</TableCell>
                    <TableCell>{t.subject?.department?.name || 'N/A'}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteTopic(t._id)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                    sx={{ py: 6, color: 'text.secondary' }}
                  >
                    No topics found. Add a topic above.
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
        maxWidth="xs"
        fullWidth
      >
        <form onSubmit={handleCreateTopic}>
          <DialogTitle sx={{ fontWeight: 700 }}>Add Learning Topic</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              {modalError && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {modalError}
                </Alert>
              )}
              <TextField
                label="Topic Name"
                fullWidth
                required
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="e.g. React Hooks"
              />
              <Box>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                >
                  Parent Subject
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  {subjects.map((sub) => (
                    <MenuItem key={sub._id} value={sub._id}>
                      {sub.name} ({sub.code})
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Adding...' : 'Add Topic'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </motion.div>
  );
};

export default Topics;
