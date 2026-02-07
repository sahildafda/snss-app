// admin/components/SessionRequests.jsx
import {
    Box,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    Button,
    VStack,
    Stack,
    Text,
    useBreakpointValue,
    useDisclosure
} from "@chakra-ui/react";
import { useState } from "react";
import ViewSessionModal from "./ViewSessionModal";

const getStatusColor = (status) => {
    if (status === "Approved") return "green";
    if (status === "Rejected") return "red";
    return "yellow";
};

const SessionRequests = ({ data = [] }) => {
    const isMobile = useBreakpointValue({ base: true, md: false });
    const [selectedSession, setSelectedSession] = useState(null);
    const { isOpen, onOpen, onClose } = useDisclosure();

    const handleView = (session) => {
        setSelectedSession(session);
        onOpen();
    };

    const handleApprove = (id) => {
        console.log("Approve session:", id);
        // TODO: call approve API
    };

    const handleReject = (id) => {
        console.log("Reject session:", id);
        // TODO: call reject API
    };

    /* ===================== MOBILE VIEW ===================== */
    if (isMobile) {
        return (
            <>
                <VStack spacing={4} align="stretch" mt={4}>
                    {data.map((r) => (
                        <Box
                            key={r.id}
                            bg="white"
                            p={4}
                            rounded="md"
                            border="1px solid"
                            borderColor="gray.100"
                        >
                            <Stack spacing={2}>
                                <Text fontWeight="600">{r.name}</Text>

                                <Text fontSize="sm" color="gray.500">
                                    {r.date} • {r.time}
                                </Text>

                                <Badge
                                    colorScheme={getStatusColor(r.status)}
                                    w="fit-content"
                                >
                                    {r.status}
                                </Badge>

                                <Text
                                    fontSize="sm"
                                    color="brand.600"
                                    cursor="pointer"
                                    onClick={() => handleView(r)}
                                >
                                    View Details
                                </Text>

                                {r.status === "Pending" && (
                                    <Stack direction="row" pt={2}>
                                        <Button
                                            size="sm"
                                            variant="primary"
                                            onClick={() => handleApprove(r.id)}
                                        >
                                            Approve
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            colorScheme="red"
                                            onClick={() => handleReject(r.id)}
                                        >
                                            Reject
                                        </Button>
                                    </Stack>
                                )}
                            </Stack>
                        </Box>
                    ))}
                </VStack>

                <ViewSessionModal
                    isOpen={isOpen}
                    onClose={onClose}
                    session={selectedSession}
                />
            </>
        );
    }

    /* ===================== DESKTOP VIEW ===================== */
    return (
        <>
            <Box
                bg="white"
                rounded="md"
                border="1px solid"
                borderColor="gray.100"
                mt={6}
                overflowX="auto"
            >
                <Table>
                    <Thead bg="gray.50">
                        <Tr>
                            <Th>Client</Th>
                            <Th>Date</Th>
                            <Th>Time</Th>
                            <Th>Status</Th>
                            <Th>Actions</Th>
                        </Tr>
                    </Thead>

                    <Tbody>
                        {data.map((r) => (
                            <Tr key={r.id}>
                                <Td fontWeight="500">{r.name}</Td>
                                <Td>{r.date}</Td>
                                <Td>{r.time}</Td>
                                <Td>
                                    <Badge colorScheme={getStatusColor(r.status)}>
                                        {r.status}
                                    </Badge>
                                </Td>
                                <Td>
                                    <Button
                                        size="sm"
                                        variant="link"
                                        color="brand.600"
                                        mr={3}
                                        onClick={() => handleView(r)}
                                    >
                                        View
                                    </Button>

                                    {r.status === "Pending" && (
                                        <>
                                            <Button
                                                size="sm"
                                                variant="primary"
                                                mr={2}
                                                onClick={() => handleApprove(r.id)}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                colorScheme="red"
                                                onClick={() => handleReject(r.id)}
                                            >
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            </Box>

            <ViewSessionModal
                isOpen={isOpen}
                onClose={onClose}
                session={selectedSession}
            />
        </>
    );
};

export default SessionRequests;