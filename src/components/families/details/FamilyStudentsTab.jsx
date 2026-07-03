import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { FamilyRepository } from '../../../repositories/familyRepository';
import ExpandableList from '../../management/ExpandableList';
import EntityLink from '../../entity/EntityLink';
import dayjs from '../../../utils/dayjs';

function StudentSummary({ student }) {
  const classLabel = student.classLevel
    ? `${student.classLevel}${student.board ? ` · ${student.board}` : ''}`
    : student.studentType ?? '—';

  return (
    <Box>
      <Typography variant="body2" fontWeight={600}>
        {student.name}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {classLabel}
      </Typography>
    </Box>
  );
}

function StudentDetails({ student }) {
  const subjects = [
    ...(student.subjects ?? []),
    ...(student.technologies ?? []),
    ...(student.languages ?? []),
  ];

  return (
    <Stack spacing={2}>
      {student.platformUserId && (
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
          {student.platformUserId}
        </Typography>
      )}
      {student.dob && (
        <Typography variant="body2" color="text.secondary">
          DOB: {student.dob}
        </Typography>
      )}
      {student.preferredMode && (
        <Typography variant="body2" color="text.secondary">
          Mode: {student.preferredMode}
        </Typography>
      )}
      {subjects.length > 0 && (
        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Subjects / Topics
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {subjects.map((s) => (
              <Chip key={s} label={s} size="small" variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}
      {student.learningGoal && (
        <Typography variant="body2" color="text.secondary">
          Goal: {student.learningGoal}
        </Typography>
      )}
      {student.budget > 0 && (
        <Typography variant="body2" color="text.secondary">
          Budget: ₹{student.budget}/mo
        </Typography>
      )}
      {student.createdAt > 0 && (
        <Typography variant="caption" color="text.secondary">
          Added: {dayjs(student.createdAt).format('MMM D, YYYY')}
        </Typography>
      )}
      <EntityLink entity="student" id={student.id} label={`Open Student: ${student.name}`} />
    </Stack>
  );
}

function FamilyStudentsTab({ parentId }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    FamilyRepository.getStudents(parentId)
      .then((data) => { if (!cancelled) { setStudents(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, [parentId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">Failed to load students: {error.message ?? String(error)}</Alert>;
  }

  return (
    <ExpandableList
      items={students}
      renderSummary={(student) => <StudentSummary student={student} />}
      renderDetails={(student) => <StudentDetails student={student} />}
      emptyState={{ title: 'No students linked', description: 'This family has no students on file yet.' }}
    />
  );
}

export default FamilyStudentsTab;
