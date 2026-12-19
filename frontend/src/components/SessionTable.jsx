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
    Icon,
} from "@chakra-ui/react";
import { FaVideo, FaCalendarAlt, FaEye, FaStar } from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";

const getStatusColor = (status) => {
    if (status === "Approved") return "green";
    if (status === "Rejected") return "red";
    if (status === "Completed") return "purple";
    if (status === "Pending") return "yellow";
    return "gray";
};

const formatDateTime = (dt) => {
    if (!dt) return null;
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return null;
    return {
        date: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        time: d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
    };
};

const isSessionEnded = (b) => {
    if (b.status === "Completed") return true;
    if (b.status === "Approved" && b.scheduledDateTime) {
        return new Date(b.scheduledDateTime).getTime() + 30 * 60 * 1000 <= Date.now();
    }
    return false;
};

const isMeetingFinished = (b) => {
    if (b.status === "Completed" || b.status === "Rejected") return true;
    if (b.feedback?.submittedAt) return true;
    if (b.scheduledDateTime) {
        return new Date(b.scheduledDateTime).getTime() + 60 * 60 * 1000 <= Date.now();
    }
    return false;
};

const SessionTable = ({ bookings, onViewDetails, onPickSlot, onGiveFeedback }) => {
    const isMobile = useBreakpointValue({ base: true, md: false });
    const { t } = useLanguage();

    return (
        <Box
            bg="white"
            rounded="3xl"
            p={{ base: 4, md: 6 }}
            shadow="sm"
            border="1px solid"
            borderColor="gray.100"
        >
            <HStack justify="space-between" mb={5}>
                <Text fontSize="lg" fontWeight="700" color="gray.800">
                    {t("sessionsHistory")}
                </Text>
                <Badge colorScheme="gray" rounded="full" px={3} py={1}>
                    {bookings.length} Total
                </Badge>
            </HStack>

            {/* ================= MOBILE VIEW ================= */}
            {isMobile ? (
                <VStack spacing={4} align="stretch">
                    {bookings.map((b) => {
                        const scheduled = formatDateTime(b.scheduledDateTime);
                        const created = formatDateTime(b.createdAt);
                        const needsSlot =
                            b.status === "Approved" &&
                            b.counsellingMode === "Online" &&
                            !b.scheduledDateTime &&
                            !b.calendlyEventUri;
                        const canFeedback = isSessionEnded(b) && !b.feedback?.submittedAt;

                        return (
                            <Box
                                key={b._id}
                                p={4}
                                rounded="2xl"
                                bg="#F8FAFC"
                                border="1px solid"
                                borderColor="gray.200"
                            >
                                <VStack align="stretch" spacing={2.5}>
                                    <HStack justify="space-between">
                                        <Text fontWeight="700" fontSize="sm" color="gray.800">
                                            {b.issueType}
                                        </Text>
                                        <Badge colorScheme={getStatusColor(b.status)} rounded="full" px={2.5}>
                                            {b.status}
                                        </Badge>
                                    </HStack>

                                    <HStack fontSize="xs" color="gray.600" justify="space-between">
                                        <Text>Mode: <strong>{b.counsellingMode}</strong></Text>
                                        <Text>{b.isFree ? "Free Offer" : `₹${b.payment?.amount || 0}`}</Text>
                                    </HStack>

                                    {scheduled ? (
                                        <Text fontSize="xs" color="brand.700" fontWeight="600">
                                            Scheduled: {scheduled.date} at {scheduled.time}
                                        </Text>
                                    ) : b.calendlyEventUri ? (
                                        <Text fontSize="xs" color="green.600" fontWeight="600">
                                            Slot booked via Calendly (check email invite)
                                        </Text>
                                    ) : (
                                        <Text fontSize="xs" color="gray.500">
                                            Requested: {created?.date} {created?.time}
                                        </Text>
                                    )}

                                    {b.feedback?.rating && (
                                        <HStack spacing={1} fontSize="xs" color="#D97706" fontWeight="700">
                                            <Icon as={FaStar} />
                                            <Text>Rated {b.feedback.rating}/5</Text>
                                        </HStack>
                                    )}

                                    <HStack pt={1} spacing={2} wrap="wrap">
                                        {needsSlot && (
                                            <Button
                                                size="xs"
                                                colorScheme="teal"
                                                leftIcon={<Icon as={FaCalendarAlt} />}
                                                rounded="full"
                                                onClick={() => onPickSlot(b)}
                                            >
                                                {t("pickSlotShort")}
                                            </Button>
                                        )}
                                        {b.status === "Approved" && b.meetingLink && !isMeetingFinished(b) && (
                                            <Button
                                                as="a"
                                                href={b.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                size="xs"
                                                colorScheme="green"
                                                leftIcon={<Icon as={FaVideo} />}
                                                rounded="full"
                                            >
                                                {t("joinGoogleMeet")}
                                            </Button>
                                        )}
                                        {canFeedback && onGiveFeedback && (
                                            <Button
                                                size="xs"
                                                colorScheme="orange"
                                                leftIcon={<Icon as={FaStar} />}
                                                rounded="full"
                                                onClick={() => onGiveFeedback(b)}
                                            >
                                                {t("giveFeedbackBtn")}
                                            </Button>
                                        )}
                                        <Button
                                            size="xs"
                                            variant="outline"
                                            leftIcon={<Icon as={FaEye} />}
                                            rounded="full"
                                            onClick={() => onViewDetails(b)}
                                        >
                                            {t("details")}
                                        </Button>
                                    </HStack>
                                </VStack>
                            </Box>
                        );
                    })}
                </VStack>
            ) : (
                /* ================= DESKTOP TABLE ================= */
                <Box overflowX="auto">
                    <Table variant="simple">
                        <Thead bg="gray.50">
                            <Tr>
                                <Th>Schedule / Requested</Th>
                                <Th>Issue & Mode</Th>
                                <Th>Fee</Th>
                                <Th>Status</Th>
                                <Th>Actions</Th>
                            </Tr>
                        </Thead>

                        <Tbody>
                            {bookings.map((b) => {
                                const scheduled = formatDateTime(b.scheduledDateTime);
                                const created = formatDateTime(b.createdAt);
                                const needsSlot =
                                    b.status === "Approved" &&
                                    b.counsellingMode === "Online" &&
                                    !b.scheduledDateTime &&
                                    !b.calendlyEventUri;
                                const canFeedback = isSessionEnded(b) && !b.feedback?.submittedAt;

                                return (
                                    <Tr key={b._id} _hover={{ bg: "gray.50" }}>
                                        <Td>
                                            {scheduled ? (
                                                <>
                                                    <Text fontWeight="600" color="brand.700" fontSize="sm">
                                                        {scheduled.date}
                                                    </Text>
                                                    <Text fontSize="xs" color="gray.500">
                                                        {scheduled.time} (Scheduled)
                                                    </Text>
                                                </>
                                            ) : b.calendlyEventUri ? (
                                                <>
                                                    <Text fontWeight="600" color="green.600" fontSize="sm">
                                                        Slot Confirmed
                                                    </Text>
                                                    <Text fontSize="xs" color="gray.500">
                                                        Via Calendly (check email)
                                                    </Text>
                                                </>
                                            ) : (
                                                <>
                                                    <Text fontWeight="500" fontSize="sm">
                                                        {created?.date}
                                                    </Text>
                                                    <Text fontSize="xs" color="gray.500">
                                                        Booked {created?.time}
                                                    </Text>
                                                </>
                                            )}
                                        </Td>
                                        <Td>
                                            <Text fontWeight="600" fontSize="sm">{b.issueType}</Text>
                                            <Badge size="sm" variant="subtle" colorScheme={b.counsellingMode === "Online" ? "blue" : "orange"}>
                                                {b.counsellingMode}
                                            </Badge>
                                        </Td>
                                        <Td>
                                            <Text fontSize="sm" fontWeight="600" color={b.isFree ? "green.600" : "gray.700"}>
                                                {b.isFree ? "Free" : `₹${b.payment?.amount || 0}`}
                                            </Text>
                                        </Td>
                                        <Td>
                                            <VStack align="start" spacing={1}>
                                                <Badge
                                                    colorScheme={getStatusColor(b.status)}
                                                    rounded="full"
                                                    px={3}
                                                    py={0.5}
                                                >
                                                    {b.status}
                                                </Badge>
                                                {b.feedback?.rating && (
                                                    <HStack spacing={1} fontSize="11px" color="#D97706" fontWeight="700">
                                                        <Icon as={FaStar} />
                                                        <Text>{b.feedback.rating}/5</Text>
                                                    </HStack>
                                                )}
                                            </VStack>
                                        </Td>
                                        <Td>
                                            <HStack spacing={2}>
                                                {needsSlot && (
                                                    <Button
                                                        size="xs"
                                                        variant="primary"
                                                        rounded="full"
                                                        leftIcon={<Icon as={FaCalendarAlt} />}
                                                        onClick={() => onPickSlot(b)}
                                                    >
                                                        {t("pickSlotShort")}
                                                    </Button>
                                                )}
                                                {b.status === "Approved" && b.meetingLink && !isMeetingFinished(b) && (
                                                    <Button
                                                        as="a"
                                                        href={b.meetingLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        size="xs"
                                                        colorScheme="green"
                                                        rounded="full"
                                                        leftIcon={<Icon as={FaVideo} />}
                                                    >
                                                        {t("joinGoogleMeet")}
                                                    </Button>
                                                )}
                                                {canFeedback && onGiveFeedback && (
                                                    <Button
                                                        size="xs"
                                                        colorScheme="orange"
                                                        rounded="full"
                                                        leftIcon={<Icon as={FaStar} />}
                                                        onClick={() => onGiveFeedback(b)}
                                                    >
                                                        {t("giveFeedbackBtn")}
                                                    </Button>
                                                )}
                                                <Button
                                                    size="xs"
                                                    variant="outline"
                                                    rounded="full"
                                                    leftIcon={<Icon as={FaEye} />}
                                                    onClick={() => onViewDetails(b)}
                                                >
                                                    {t("details")}
                                                </Button>
                                            </HStack>
                                        </Td>
                                    </Tr>
                                );
                            })}
                        </Tbody>
                    </Table>
                </Box>
            )}
        </Box>
    );
};

export default SessionTable;
