import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import InfoRow from '../../common/InfoRow';
import StatusChip from '../../management/StatusChip';
import PriorityChip from '../../management/PriorityChip';
import { CASE_STATUS_KEY } from '../reportStatusMap';
import dayjs from '../../../utils/dayjs';

function ReportOverviewTab({ item }) {
  const reporterLabel = item.tutorName ? `Reporter — ${item.tutorName}` : 'Reporter (Tutor UID)';
  const reporterValue = item.tutorName
    ? `${item.tutorName} (${item.tutorId || '—'})`
    : (item.tutorId || '—');

  const reportedLabel = item.parentName ? `Reported Party — ${item.parentName}` : 'Reported Party (Parent UID)';
  const reportedValue = item.parentName
    ? `${item.parentName} (${item.parentId || '—'})`
    : (item.parentId || '—');

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
        <Typography variant="subtitle2" fontWeight={700}>
          Status
        </Typography>
        <StatusChip status={CASE_STATUS_KEY[item.status]} />
        <PriorityChip priority={item.priority} />
      </Stack>
      <Stack spacing={2}>
        <InfoRow icon={TagOutlinedIcon} label="Report ID" value={item.trackingId} />
        <InfoRow icon={CategoryOutlinedIcon} label="Category" value={item.category} />
        <InfoRow icon={PersonOutlinedIcon} label={reporterLabel} value={reporterValue} />
        <InfoRow icon={PeopleOutlinedIcon} label={reportedLabel} value={reportedValue} />
        {item.applicationId && (
          <InfoRow icon={LinkOutlinedIcon} label="Application ID" value={item.applicationId} />
        )}
        <InfoRow
          icon={CalendarTodayOutlinedIcon}
          label="Submitted"
          value={dayjs(item.submittedDate).format('MMMM D, YYYY · h:mm A')}
        />
        {item.assignedTo && (
          <InfoRow
            icon={AssignmentIndOutlinedIcon}
            label="Assigned To"
            value={item.assignedTo}
          />
        )}
        {item.updatedBy && (
          <InfoRow icon={AdminPanelSettingsOutlinedIcon} label="Last Handled By" value={item.updatedBy} />
        )}
      </Stack>
    </Stack>
  );
}

export default ReportOverviewTab;
