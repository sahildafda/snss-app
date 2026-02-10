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
                                    <Badge colorScheme="green">{s.status}</Badge>
                                </HStack>

                                <Text fontSize="sm" color="gray.500">
                                    {s.time}
                                </Text>

                                <Text fontSize="sm">
                                    <strong>Counselor:</strong> {s.counselor}
                                </Text>

                                <Text fontSize="sm">
                                    <strong>Type:</strong> {s.type}
                                </Text>

                                <Button
                                    size="sm"
                                    variant="link"
                                    colorScheme="teal"
                                    alignSelf="flex-start"
                                >
                                    View Notes
                                </Button>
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
                            <Th>Counselor</Th>
                            <Th>Type</Th>
                            <Th>Status</Th>
                            <Th>Actions</Th>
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
                                <Td>{s.counselor}</Td>
                                <Td>{s.type}</Td>
                                <Td>
                                    <Badge colorScheme="green">{s.status}</Badge>
                                </Td>
                                <Td>
                                    <Text
                                        color="teal.500"
                                        cursor="pointer"
                                        _hover={{ textDecoration: "underline" }}
                                    >
                                        View Notes
                                    </Text>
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