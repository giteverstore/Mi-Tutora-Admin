import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EmptyState from './EmptyState';

// Generic expand/collapse list shared by any entity that needs a row of
// summary info with progressively-disclosed detail underneath (students'
// subjects/tutors/history today; could be sessions, devices, anything with
// the same "summary row -> expanded detail" shape tomorrow). Knows nothing
// about what it's rendering — callers supply renderSummary/renderDetails.
function ExpandableList({ items, getRowId = (item) => item.id, renderSummary, renderDetails, emptyState = {} }) {
  const [expandedId, setExpandedId] = useState(null);

  if (items.length === 0) {
    return <EmptyState {...emptyState} />;
  }

  return (
    <Stack spacing={0}>
      {items.map((item, index) => {
        const id = getRowId(item);
        const isExpanded = expandedId === id;

        return (
          <Box key={id}>
            <Stack
              direction="row"
              spacing={1.5}
              onClick={() => setExpandedId(isExpanded ? null : id)}
              sx={{ alignItems: 'center', py: 1.5, cursor: 'pointer' }}
            >
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>{renderSummary(item)}</Box>
              <IconButton
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  setExpandedId(isExpanded ? null : id);
                }}
                sx={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
              >
                <ExpandMoreIcon fontSize="small" />
              </IconButton>
            </Stack>
            <Collapse in={isExpanded} unmountOnExit>
              <Box sx={{ pb: 2 }}>{renderDetails(item)}</Box>
            </Collapse>
            {index < items.length - 1 && <Divider />}
          </Box>
        );
      })}
    </Stack>
  );
}

export default ExpandableList;
