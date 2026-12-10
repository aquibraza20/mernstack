import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  Email,
  Lock,
  School,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const DEMO_USERS = [
  { label: 'Admin', email: 'admin@qbms.com', color: 'primary' },
  { label: 'Faculty', email: 'faculty@qbms.com', color: 'success' },
  { label: 'HOD', email: 'hod@qbms.com', color: 'warning' },
  { label: 'Exam Cell', email: 'examcell@qbms.com', color: 'secondary' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemoCredentials = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle at 10% 20%, rgba(47, 99, 255, 0.12) 0%, rgba(244, 246, 252, 1) 90%)',
        p: 2,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <Card
          sx={{
            width: 440,
            maxWidth: '100%',
            p: 1,
            boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
            borderRadius: 4,
          }}
        >
          <CardContent sx={{ p: 3.5 }}>
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              mb={4}
            >
              <Box
                sx={{
                  background: 'linear-gradient(135deg, #2f63ff 0%, #1e40af 100%)',
                  width: 52,
                  height: 52,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  mb: 1.5,
                  boxShadow: '0 4px 14px rgba(47, 99, 255, 0.4)',
                }}
              >
                <School fontSize="medium" />
              </Box>
              <Typography variant="h5" fontWeight={800} color="primary.main">
                QBMS
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                mt={0.5}
              >
                Question Bank Management System
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" fontSize="small" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{ py: 1.5, fontSize: '0.95rem', borderRadius: 2, mt: 0.5 }}
                >
                  {submitting ? 'Signing In...' : 'Sign In'}
                </Button>
              </Stack>
            </form>

            <Box mt={3.5} pt={3} sx={{ borderTop: '1px solid #e2e8f0' }}>
              <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                mb={1.5}
                align="center"
              >
                QUICK DEMO ACCESS — Password: <strong>password123</strong>
              </Typography>
              <Grid container spacing={1} justifyContent="center">
                {DEMO_USERS.map((item) => (
                  <Grid item key={item.label}>
                    <Chip
                      label={item.label}
                      color={item.color}
                      variant="outlined"
                      clickable
                      size="small"
                      onClick={() => fillDemoCredentials(item.email)}
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Box>
  );
};

export default Login;
