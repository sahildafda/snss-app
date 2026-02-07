// components/SessionTable.jsx
import {
    Box,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    Text
} from "@chakra-ui/react";

const SessionTable = ({ sessions }) => {
    return (
        <Box bg="white" rounded="2xl" p={6} border="1px solid" borderColor="gray.100">
            <Text fontWeight="semibold" mb={4}>
                Recent Sessions
            </Text>

            <Table variant="simple">
                <Thead>
                    <Tr>
                        <Th>Date & Time</Th>
                        <Th>Counselor</Th>
                        <Th>Type</Th>
                        <Th>Status</Th>
                        <Th>Actions</Th>
                    </Tr>
                </Thead>

                <Tbody>
                    {sessions.map((s, i) => (
                        <Tr key={i}>
                            <Td>
                                <Text fontWeight="medium">{s.date}</Text>
                                <Text fontSize="sm" color="gray.500">{s.time}</Text>
                            </Td>
                            <Td>{s.counselor}</Td>
                            <Td>{s.type}</Td>
                            <Td>
                                <Badge colorScheme="green">{s.status}</Badge>
                            </Td>
                            <Td color="teal.500" cursor="pointer">
                                View Notes
                            </Td>
                        </Tr>
                    ))}
                </Tbody>
            </Table>
        </Box>
    );
};

export default SessionTable;