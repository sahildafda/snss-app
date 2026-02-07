// components/SessionList.jsx
import {
    Box,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Text
} from "@chakra-ui/react";
import StatusBadge from "./StatusBadge";

const SessionList = ({ sessions }) => {
    return (
        <Box bg="white" p={5} rounded="lg" shadow="sm">
            <Text fontSize="lg" fontWeight="semibold" mb={4}>
                Previous Sessions
            </Text>

            <Table variant="simple">
                <Thead>
                    <Tr>
                        <Th>Date</Th>
                        <Th>Time</Th>
                        <Th>Status</Th>
                    </Tr>
                </Thead>

                <Tbody>
                    {sessions.length === 0 ? (
                        <Tr>
                            <Td colSpan={3}>No sessions found</Td>
                        </Tr>
                    ) : (
                        sessions.map((s, i) => (
                            <Tr key={i}>
                                <Td>{s.date}</Td>
                                <Td>{s.time}</Td>
                                <Td>
                                    <StatusBadge status={s.status} />
                                </Td>
                            </Tr>
                        ))
                    )}
                </Tbody>
            </Table>
        </Box>
    );
};

export default SessionList;