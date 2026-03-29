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
    Text,
    VStack,
    HStack,
    useBreakpointValue,
    Button,
} from "@chakra-ui/react";

const SessionTable = ({ sessions }) => {
    const isMobile = useBreakpointValue({ base: true, md: false });

    const getStatusColor = (status) => {
        if (status === "Approved") return "green";
        if (status === "Rejected") return "red";
        if (status === "Pending") return "yellow";
        return "gray";
    };

    return (
        <Box
            bg="white"
            rounded="3xl"
            p={{ base: 4, md: 6 }}
            shadow="sm"
            border="1px solid"
            borderColor="gray.100"
        >
            <Text fontWeight="semibold" mb={6}>
                Sessions History
            </Text>

            {/* ================= MOBILE VIEW ================= */}
            {isMobile ? (
                <VStack spacing={4} align="stretch">
                    {sessions.map((s, i) => (
                        <Box
                            key={i}
                            p={4}
                            rounded="2xl"
                            bg="gray.50"
                            border="1px solid"
                            borderColor="gray.100"
                        >
                            <VStack align="start" spacing={2}>
                                <HStack justify="space-between" w="full">
                                    <Text fontWeight="medium">{s.date}</Text>
                                    <Badge colorScheme={getStatusColor(s.status)}>
                                        {s.status}
                                    </Badge>
                                </HStack>

                                <Text fontSize="sm" color="gray.500">
                                    {s.time}
                                </Text>

                                <Text fontSize="sm">
                                    <strong>Type:</strong> {s.type}
                                </Text>
                            </VStack>
                        </Box>
                    ))}
                </VStack>
            ) : (
                /* ================= DESKTOP TABLE ================= */
                <Table variant="simple">
                    <Thead>
                        <Tr>
                            <Th>Date & Time</Th>
                            <Th>Type</Th>
                            <Th>Status</Th>
                        </Tr>
                    </Thead>

                    <Tbody>
                        {sessions.map((s, i) => (
                            <Tr key={i} _hover={{ bg: "gray.50" }}>
                                <Td>
                                    <Text fontWeight="medium">{s.date}</Text>
                                    <Text fontSize="sm" color="gray.500">
                                        {s.time}
                                    </Text>
                                </Td>
                                <Td>{s.type}</Td>
                                <Td>
                                    <Badge colorScheme={getStatusColor(s.status)}>
                                        {s.status}
                                    </Badge>
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            )}
        </Box>
    );
};

export default SessionTable;