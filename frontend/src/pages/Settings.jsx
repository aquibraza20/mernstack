import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Add, Delete, Edit } from '@mui/icons-material';
import { motion } from 'framer-motion';
import api from '../services/api';

const ROLE_CHIP_COLORS = {
  admin: 'primary',
  hod: 'warning',
  examcell: 'secondary',
  faculty: 'default',
};

const Settings = () => {
  const location = useLocation();
  const getTabFromPath = (pathname) => {
    if (pathname.endsWith('/subjects')) return 1;
    if (pathname.endsWith('/users')) return 2;
    return 0;
  };

  const [activeTab, setActiveTab] = useState(() =>
    getTabFromPath(location.pathname)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [openDeptModal, setOpenDeptModal] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');

  const [openSubModal, setOpenSubModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subSemester, setSubSemester] = useState('Semester 1');
  const [subDepartment, setSubDepartment] = useState('');
  const [subCredits, setSubCredits] = useState(4);

  const [openUserModal, setOpenUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userRole, setUserRole] = useState('faculty');
  const [userDepartment, setUserDepartment] = useState('');
  const [userDesignation, setUserDesignation] = useState('');

  useEffect(() => {
    setActiveTab(getTabFromPath(location.pathname));
  }, [location.pathname]);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [deptRes, subRes, userRes] = await Promise.all([
        api.get('/admin/departments'),
        api.get('/admin/subjects'),
        api.get('/admin/users'),
      ]);
      setDepartments(deptRes.data);
      setSubjects(subRes.data);
      setUsers(userRes.data);
    } catch {
      setError('Error loading admin data. Please ensure you are logged in as Admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleCreateDept = async (event) => {
    event.preventDefault();
    try {
      await api.post('/admin/departments', { name: deptName, code: deptCode });
      setOpenDeptModal(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating department');
    }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await api.delete(`/admin/departments/${id}`);
      fetchAll();
    } catch {
      setError('Error deleting department');
    }
  };

  const handleCreateSubject = async (event) => {
    event.preventDefault();
    try {
      await api.post('/admin/subjects', {
        name: subName,
        code: subCode,
        semester: subSemester,
        department: subDepartment,
        credits: parseInt(subCredits, 10),
      });
      setOpenSubModal(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating subject');
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await api.delete(`/admin/subjects/${id}`);
      fetchAll();
    } catch {
      setError('Error deleting subject');
    }
  };

  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setUserRole(u.role);
    setUserDepartment(u.department?._id || '');
    setUserDesignation(u.designation || '');
    setOpenUserModal(true);
  };

  const handleSaveUser = async (event) => {
    event.preventDefault();
    try {
      await api.put(`/admin/users/${editingUser._id}`, {
        role: userRole,
        department: userDepartment || null,
        designation: userDesignation,
      });
      setOpenUserModal(false);
      fetchAll();
    } catch {
      setError('Error updating user');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchAll();
    } catch {
      setError('Error deleting user');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Box mb={3.5}>
        <Typography variant="h4" fontWeight={800}>
          Admin Control Center
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure departments, subjects, and manage user roles and permissions.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 2 }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Departments" />
          <Tab label="Subjects" />
          <Tab label="Users & Roles" />
        </Tabs>
      </Card>

      {activeTab === 0 && (
        <Box>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h6" fontWeight={700}>
              Academic Departments
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setDeptName('');
                setDeptCode('');
                setOpenDeptModal(true);
              }}
            >
              Add Department
            </Button>
          </Box>
          <TableContainer
            component={Paper}
            sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}
          >
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  {['Code', 'Department Name', 'Actions'].map((col) => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 700 }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {departments.map((d) => (
                  <TableRow key={d._id} hover>
                    <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                      {d.code}
                    </TableCell>
                    <TableCell>{d.name}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteDept(d._id)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h6" fontWeight={700}>
              Course Subjects
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setSubName('');
                setSubCode('');
                setSubSemester('Semester 1');
                setSubDepartment(departments[0]?._id || '');
                setSubCredits(4);
                setOpenSubModal(true);
              }}
            >
              Add Subject
            </Button>
          </Box>
          <TableContainer
            component={Paper}
            sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}
          >
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  {[
                    'Code',
                    'Subject Name',
                    'Semester',
                    'Department',
                    'Credits',
                    'Actions',
                  ].map((col) => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 700 }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {subjects.map((s) => (
                  <TableRow key={s._id} hover>
                    <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>
                      {s.code}
                    </TableCell>
                    <TableCell>{s.name}</TableCell>
                    <TableCell>{s.semester}</TableCell>
                    <TableCell>{s.department?.name}</TableCell>
                    <TableCell>{s.credits}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteSubject(s._id)}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {activeTab === 2 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={2}>
            User Access Rights
          </Typography>
          <TableContainer
            component={Paper}
            sx={{ borderRadius: 2, border: '1px solid #e2e8f0' }}
          >
            <Table>
              <TableHead sx={{ bgcolor: '#f8fafc' }}>
                <TableRow>
                  {[
                    'Name',
                    'Email',
                    'Designation',
                    'Department',
                    'Role',
                    'Actions',
                  ].map((col) => (
                    <TableCell
                      key={col}
                      sx={{ fontWeight: 700 }}
                      align={col === 'Actions' ? 'center' : 'left'}
                    >
                      {col}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u._id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.designation || '—'}</TableCell>
                    <TableCell>{u.department?.name || '—'}</TableCell>
                    <TableCell>
                      <Chip
                        label={u.role}
                        color={ROLE_CHIP_COLORS[u.role] || 'default'}
                        size="small"
                        sx={{ fontWeight: 700, textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={0.5} justifyContent="center">
                        <IconButton
                          color="primary"
                          onClick={() => handleOpenEditUser(u)}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDeleteUser(u._id)}
                          disabled={u.email === 'admin@qbms.com'}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Dialog
        open={openDeptModal}
        onClose={() => setOpenDeptModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <form onSubmit={handleCreateDept}>
          <DialogTitle sx={{ fontWeight: 700 }}>Create Department</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField
                label="Department Name"
                required
                fullWidth
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
              />
              <TextField
                label="Department Code (uppercase)"
                required
                fullWidth
                value={deptCode}
                onChange={(e) => setDeptCode(e.target.value)}
                placeholder="e.g. CSE"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDeptModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={openSubModal}
        onClose={() => setOpenSubModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <form onSubmit={handleCreateSubject}>
          <DialogTitle sx={{ fontWeight: 700 }}>Create Subject</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <TextField
                label="Subject Name"
                required
                fullWidth
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
              />
              <TextField
                label="Subject Code"
                required
                fullWidth
                value={subCode}
                onChange={(e) => setSubCode(e.target.value)}
                placeholder="e.g. CSE301"
              />
              <Box>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                >
                  Semester
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={subSemester}
                  onChange={(e) => setSubSemester(e.target.value)}
                >
                  {[
                    'Semester 1',
                    'Semester 2',
                    'Semester 3',
                    'Semester 4',
                    'Semester 5',
                    'Semester 6',
                  ].map((sem) => (
                    <MenuItem key={sem} value={sem}>
                      {sem}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                >
                  Department
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={subDepartment}
                  onChange={(e) => setSubDepartment(e.target.value)}
                >
                  {departments.map((d) => (
                    <MenuItem key={d._id} value={d._id}>
                      {d.name}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
              <TextField
                label="Credits"
                required
                type="number"
                fullWidth
                value={subCredits}
                onChange={(e) => setSubCredits(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenSubModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={openUserModal}
        onClose={() => setOpenUserModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <form onSubmit={handleSaveUser}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Edit User Permissions
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2} pt={1}>
              <Typography variant="body2" color="text.secondary">
                Configuring: <strong>{editingUser?.name}</strong>
              </Typography>
              <Box>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                >
                  System Role
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                >
                  <MenuItem value="faculty">Faculty</MenuItem>
                  <MenuItem value="hod">HOD / Moderator</MenuItem>
                  <MenuItem value="examcell">Exam Cell</MenuItem>
                  <MenuItem value="admin">Administrator</MenuItem>
                </Select>
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  fontWeight={700}
                  color="text.secondary"
                >
                  Department
                </Typography>
                <Select
                  size="small"
                  fullWidth
                  value={userDepartment}
                  onChange={(e) => setUserDepartment(e.target.value)}
                >
                  <MenuItem value="">None</MenuItem>
                  {departments.map((d) => (
                    <MenuItem key={d._id} value={d._id}>
                      {d.name}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
              <TextField
                label="Designation"
                fullWidth
                value={userDesignation}
                onChange={(e) => setUserDesignation(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenUserModal(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Save Changes
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </motion.div>
  );
};

export default Settings;
