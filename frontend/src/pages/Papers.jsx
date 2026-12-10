import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { Description, FileDownload } from '@mui/icons-material';
import api, { API_BASE_URL } from '../services/api';

const Papers = () => {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPapers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/papers');
      setPapers(res.data);
    } catch (err) {
      console.error(err);
      setError('Error loading generated papers list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPapers();
  }, []);

  const handleDownload = (paperId, setIdx, isKey = false) => {
    const token = localStorage.getItem('token');
    const url = `${API_BASE_URL}/papers/${paperId}/download/${setIdx}${
      isKey ? '?key=true' : ''
    }`;
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const objectUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        const paper = papers.find((p) => p._id === paperId);
        a.href = objectUrl;
        a.download = `${paper?.subject?.code || 'paper'}_Set_${String.fromCharCode(
          65 + setIdx
        )}${isKey ? '_Key' : ''}.pdf`;
        a.click();
      });
  };

  return (
    <Box className="fade-in">
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          Generated Question Papers
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Browse and download previously compiled exam papers and marking keys.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={8}>
          <CircularProgress />
        </Box>
      ) : (
        <Stack spacing={2.5}>
          {papers.length > 0 ? (
            papers.map((paper) => (
              <Card
                key={paper._id}
                className="pulse-hover smooth-transition"
              >
                <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                  <Box
                    display="flex"
                    flexWrap="wrap"
                    justifyContent="space-between"
                    alignItems="center"
                    gap={2}
                  >
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          bgcolor: 'primary.light',
                          color: 'primary.main',
                          p: 1.5,
                          borderRadius: 3,
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <Description fontSize="large" />
                      </Box>
                      <Box>
                        <Typography variant="h6" fontWeight={700}>
                          {paper.subject?.name} ({paper.subject?.code})
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {paper.examType} • Total Marks: {paper.totalMarks} •
                          Duration: {paper.duration} Min • Created by:{' '}
                          {paper.createdBy?.name}
                        </Typography>
                      </Box>
                    </Box>

                    <Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        display="block"
                        mb={1}
                        align="right"
                      >
                        DOWNLOAD QUESTION PAPERS
                      </Typography>
                      <Stack direction="row" spacing={1}>
                        {paper.generatedSets.map((set, idx) => (
                          <Button
                            key={idx}
                            variant="contained"
                            size="small"
                            startIcon={<FileDownload />}
                            onClick={() => handleDownload(paper._id, idx, false)}
                          >
                            {set.setName}
                          </Button>
                        ))}
                      </Stack>

                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        display="block"
                        mt={1.5}
                        mb={1}
                        align="right"
                      >
                        DOWNLOAD ANSWER KEYS
                      </Typography>
                      <Stack direction="row" spacing={1}>
                        {paper.generatedSets.map((set, idx) => (
                          <Button
                            key={idx}
                            variant="outlined"
                            color="success"
                            size="small"
                            startIcon={<FileDownload />}
                            onClick={() => handleDownload(paper._id, idx, true)}
                          >
                            Key {set.setName.split(' ')[1]}
                          </Button>
                        ))}
                      </Stack>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))
          ) : (
            <Typography
              variant="body1"
              color="text.secondary"
              align="center"
              py={6}
            >
              No question papers generated yet. Go to the dashboard to compile
              one.
            </Typography>
          )}
        </Stack>
      )}
    </Box>
  );
};

export default Papers;
