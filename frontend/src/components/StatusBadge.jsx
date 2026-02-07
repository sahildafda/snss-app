// components/StatusBadge.jsx
import { Badge } from "@chakra-ui/react";

const StatusBadge = ({ status }) => {
    const color =
        status === "Approved"
            ? "green"
            : status === "Rejected"
                ? "red"
                : "yellow";

    return (
        <Badge colorScheme={color} variant="subtle">
            {status}
        </Badge>
    );
};

export default StatusBadge;
