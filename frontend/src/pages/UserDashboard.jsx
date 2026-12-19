import {
    Box,
    Heading,
    Text,
    Button,
    VStack,
    HStack,
    Spinner,
    Center,
    Badge,
    useToast,
    SimpleGrid,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    ModalFooter,
    Grid,
    Icon,
    Flex,
    useDisclosure,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import { FaCalendarAlt, FaVideo, FaClock, FaPlus, FaStar, FaBell } from "react-icons/fa";
import Navbar from "../components/Navbar";
import OfferCard from "../components/OfferCard";
import SessionTable from "../components/SessionTable";
import CalendlyModal from "../components/CalendlyModal";
import FeedbackModal from "../components/FeedbackModal";
import api from "../services/api";
import Footer from "../components/Footer";
import SeoHead from "../components/SeoHead";
import { useLanguage } from "../context/LanguageContext";

const MotionBox = motion.create(Box);

const getISTDateKey = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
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

const UserDashboard = () => {
    const navigate = useNavigate();
    const toast = useToast();
    const { t } = useLanguage();

    const storedUser = localStorage.getItem("user");
    let user = null;
    try {
        user = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        user = null;
    }

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [offerInfo, setOfferInfo] = useState(null);
    const [calendlyUrl, setCalendlyUrl] = useState("");
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [calendlyBooking, setCalendlyBooking] = useState(null);
    const [feedbackBooking, setFeedbackBooking] = useState(null);

    const {
        isOpen: isCalendlyOpen,
        onOpen: openCalendly,
        onClose: closeCalendly,
    } = useDisclosure();

    const {
        isOpen: isFeedbackOpen,
        onOpen: openFeedback,
        onClose: closeFeedback,
    } = useDisclosure();

    const fetchDashboardData = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token || !user) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
            return;
        }

        try {
            const [bookingsRes, freeRes, settingsRes] = await Promise.all([
                api.get("/bookings", { headers: { Authorization: `Bearer ${token}` } }),
                api.get("/bookings/check-free", { headers: { Authorization: `Bearer ${token}` } }),
                api.get("/settings/public"),
            ]);

            if (bookingsRes.data.success) {
                const list = bookingsRes.data.bookings || [];
                setBookings(list);

                // Auto-prompt post-meeting feedback if session ended & not yet reviewed
                const needsFeedback = list.find(
                    (b) => isSessionEnded(b) && !b.feedback?.submittedAt
                );
                if (needsFeedback) {
                    const key = `sarthi_feedback_prompted_${needsFeedback._id}`;
                    if (!sessionStorage.getItem(key)) {
                        sessionStorage.setItem(key, "1");
                        setFeedbackBooking(needsFeedback);
                        openFeedback();
                    }
                }
            }
            setOfferInfo(freeRes.data);
            setCalendlyUrl(settingsRes.data?.calendlySchedulingUrl || "");
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
            } else {
                toast({
                    title: "Could not load dashboard",
                    status: "error",
                });
            }
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate, toast]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handlePickSlot = (booking) => {
        setCalendlyBooking(booking);
        openCalendly();
    };

    const handleSlotSaved = (updatedBooking) => {
        setBookings((prev) =>
            prev.map((b) => (b._id === updatedBooking._id ? updatedBooking : b))
        );
    };

    const handleOpenFeedback = (booking) => {
        setFeedbackBooking(booking);
        openFeedback();
    };

    const handleFeedbackSubmitted = (updatedBooking) => {
        setBookings((prev) =>
            prev.map((b) => (b._id === updatedBooking._id ? updatedBooking : b))
        );
    };

    const todayKey = getISTDateKey(new Date());
    const todaysSessions = bookings.filter(
        (b) =>
            b.status === "Approved" &&
            b.scheduledDateTime &&
            getISTDateKey(b.scheduledDateTime) === todayKey &&
            !isMeetingFinished(b)
    );

    const pendingSlotBooking = bookings.find(
        (b) =>
            b.status === "Approved" &&
            b.counsellingMode === "Online" &&
            !b.scheduledDateTime &&
            !b.calendlyEventUri
    );

    const upcomingScheduled = bookings.find(
        (b) =>
            b.status === "Approved" &&
            (b.scheduledDateTime || b.calendlyEventUri) &&
            !isMeetingFinished(b) &&
            !todaysSessions.some((ts) => ts._id === b._id)
    );

    const pendingFeedbackBooking = bookings.find(
        (b) => isSessionEnded(b) && !b.feedback?.submittedAt
    );

    const completedCount = bookings.filter((b) => b.status === "Completed").length;
    const approvedCount = bookings.filter((b) => b.status === "Approved").length;

    return (
        <Box bg="#F6FAF9" minH="100vh" display="flex" flexDirection="column">
            <SeoHead title="My Dashboard — Sarthi" noIndex />
            <Navbar user={user} />

            <Box flex="1" maxW="7xl" w="full" mx="auto" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
                {/* ================= HERO ================= */}
                <MotionBox
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    bgGradient="linear(to-r, brand.600, brand.800)"
                    color="white"
                    p={{ base: 6, md: 8 }}
                    rounded="3xl"
                    shadow="lg"
                    mb={6}
                >
                    <Flex
                        direction={{ base: "column", md: "row" }}
                        align={{ base: "start", md: "center" }}
                        justify="space-between"
                        gap={5}
                    >
                        <VStack align="start" spacing={2}>
                            <Badge bg="whiteAlpha.200" color="white" px={3} py={1} rounded="full">
                                {t("clientPortal")}
                            </Badge>
                            <Heading size={{ base: "md", md: "lg" }}>
                                {t("welcomeUser")} {user?.name} 🌿
                            </Heading>
                            <Text fontSize="sm" opacity={0.9}>
                                {t("portalSub")}
                            </Text>
                        </VStack>

                        <Button
                            size="lg"
                            bg="white"
                            color="brand.700"
                            rounded="full"
                            px={7}
                            leftIcon={<Icon as={FaPlus} />}
                            _hover={{ bg: "teal.50", transform: "translateY(-1px)" }}
                            w={{ base: "full", md: "auto" }}
                            onClick={() => navigate("/user/book-slot")}
                        >
                            {t("bookNewSession")}
                        </Button>
                    </Flex>
                </MotionBox>

                {/* ================= QUICK STATS ================= */}
                <SimpleGrid columns={{ base: 3 }} spacing={{ base: 3, md: 5 }} mb={6}>
                    <StatBox label={t("totalRequests")} value={bookings.length} />
                    <StatBox label={t("activeApproved")} value={approvedCount} color="green.600" />
                    <StatBox label={t("completed")} value={completedCount} color="purple.600" />
                </SimpleGrid>

                {/* ================= HAPPENING TODAY BANNER ================= */}
                {todaysSessions.map((ts) => (
                    <Box
                        key={ts._id}
                        bgGradient="linear(to-r, teal.50, emerald.50)"
                        border="2px solid"
                        borderColor="brand.400"
                        p={{ base: 5, md: 6 }}
                        rounded="2xl"
                        mb={6}
                        shadow="md"
                    >
                        <Flex
                            direction={{ base: "column", md: "row" }}
                            align={{ base: "start", md: "center" }}
                            justify="space-between"
                            gap={4}
                        >
                            <VStack align="start" spacing={1.5}>
                                <HStack>
                                    <Badge colorScheme="teal" rounded="full" px={3} py={0.5}>
                                        <HStack spacing={1.5}>
                                            <Icon as={FaBell} boxSize={2.5} />
                                            <Text>{t("todaySessionBadge")}</Text>
                                        </HStack>
                                    </Badge>
                                    <Badge colorScheme={ts.counsellingMode === "Online" ? "blue" : "orange"} rounded="full">
                                        {ts.counsellingMode}
                                    </Badge>
                                </HStack>
                                <Heading size="sm" color="gray.800">
                                    {t("todaySessionTitle")} — {ts.issueType}
                                </Heading>
                                <HStack fontSize="sm" color="brand.700" fontWeight="700">
                                    <Icon as={FaClock} />
                                    <Text>
                                        {new Date(ts.scheduledDateTime).toLocaleTimeString("en-IN", {
                                            timeZone: "Asia/Kolkata",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}{" "}
                                        IST
                                    </Text>
                                </HStack>
                            </VStack>

                            {ts.meetingLink && (
                                <Button
                                    as="a"
                                    href={ts.meetingLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="primary"
                                    rounded="full"
                                    px={6}
                                    leftIcon={<Icon as={FaVideo} />}
                                    w={{ base: "full", md: "auto" }}
                                >
                                    {t("joinGoogleMeet")}
                                </Button>
                            )}
                        </Flex>
                    </Box>
                ))}

                {/* ================= POST-MEETING FEEDBACK BANNER ================= */}
                {pendingFeedbackBooking && (
                    <Box
                        bgGradient="linear(to-r, yellow.50, orange.50)"
                        border="1px solid"
                        borderColor="orange.200"
                        p={{ base: 5, md: 6 }}
                        rounded="2xl"
                        mb={6}
                        shadow="sm"
                    >
                        <Flex
                            direction={{ base: "column", md: "row" }}
                            align={{ base: "start", md: "center" }}
                            justify="space-between"
                            gap={4}
                        >
                            <VStack align="start" spacing={1}>
                                <Badge colorScheme="orange" rounded="full" px={3}>
                                    {t("feedbackBannerBadge")}
                                </Badge>
                                <Heading size="sm" color="gray.800">
                                    {t("feedbackBannerTitle")}
                                </Heading>
                                <Text fontSize="sm" color="gray.600">
                                    {t("feedbackBannerSub")}
                                </Text>
                            </VStack>

                            <Button
                                colorScheme="orange"
                                rounded="full"
                                px={6}
                                leftIcon={<Icon as={FaStar} />}
                                flexShrink={0}
                                w={{ base: "full", md: "auto" }}
                                onClick={() => handleOpenFeedback(pendingFeedbackBooking)}
                            >
                                {t("giveFeedbackBtn")}
                            </Button>
                        </Flex>
                    </Box>
                )}

                {/* ================= ACTION REQUIRED: PICK CALENDLY SLOT ================= */}
                {pendingSlotBooking && (
                    <Box
                        bgGradient="linear(to-r, orange.50, yellow.50)"
                        border="1px solid"
                        borderColor="orange.200"
                        p={{ base: 5, md: 6 }}
                        rounded="2xl"
                        mb={6}
                        shadow="sm"
                    >
                        <Flex
                            direction={{ base: "column", md: "row" }}
                            align={{ base: "start", md: "center" }}
                            justify="space-between"
                            gap={4}
                        >
                            <VStack align="start" spacing={1}>
                                <Badge colorScheme="orange" rounded="full" px={3}>
                                    {t("actionRequired")}
                                </Badge>
                                <Heading size="sm" color="gray.800">
                                    {pendingSlotBooking.issueType} ({pendingSlotBooking.counsellingMode})
                                </Heading>
                                <Text fontSize="sm" color="gray.600">
                                    {t("step3Desc")}
                                </Text>
                            </VStack>

                            <Button
                                variant="primary"
                                rounded="full"
                                px={6}
                                leftIcon={<Icon as={FaCalendarAlt} />}
                                flexShrink={0}
                                w={{ base: "full", md: "auto" }}
                                onClick={() => handlePickSlot(pendingSlotBooking)}
                            >
                                {t("pickSlotNow")}
                            </Button>
                        </Flex>
                    </Box>
                )}

                {/* ================= UPCOMING SCHEDULED SESSION ================= */}
                {upcomingScheduled && (
                    <Box
                        bg="white"
                        border="2px solid"
                        borderColor="teal.200"
                        p={{ base: 5, md: 6 }}
                        rounded="2xl"
                        mb={6}
                        shadow="sm"
                    >
                        <Flex
                            direction={{ base: "column", md: "row" }}
                            align={{ base: "start", md: "center" }}
                            justify="space-between"
                            gap={4}
                        >
                            <VStack align="start" spacing={1.5}>
                                <Badge colorScheme="green" rounded="full" px={3}>
                                    {t("upcomingSession")}
                                </Badge>
                                <Heading size="sm" color="gray.800">
                                    {upcomingScheduled.issueType} ({upcomingScheduled.counsellingMode})
                                </Heading>
                                <HStack fontSize="sm" color="brand.700" fontWeight="600">
                                    <Icon as={FaClock} />
                                    <Text>
                                        {upcomingScheduled.scheduledDateTime
                                            ? new Date(upcomingScheduled.scheduledDateTime).toLocaleString("en-IN", {
                                                  dateStyle: "full",
                                                  timeStyle: "short",
                                              })
                                            : "Slot booked via Calendly — check your email for calendar invite & Meet link"}
                                    </Text>
                                </HStack>
                                {upcomingScheduled.adminComment && (
                                    <Text fontSize="xs" color="gray.600">
                                        Note from Sarthi: {upcomingScheduled.adminComment}
                                    </Text>
                                )}
                            </VStack>

                            {upcomingScheduled.meetingLink && (
                                <Button
                                    as="a"
                                    href={upcomingScheduled.meetingLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    colorScheme="green"
                                    rounded="full"
                                    px={6}
                                    leftIcon={<Icon as={FaVideo} />}
                                    w={{ base: "full", md: "auto" }}
                                >
                                    {t("joinGoogleMeet")}
                                </Button>
                            )}
                        </Flex>
                    </Box>
                )}

                {/* ================= DYNAMIC OFFER ================= */}
                <Box mb={6}>
                    <OfferCard offerInfo={offerInfo} />
                </Box>

                {/* ================= SESSION TABLE ================= */}
                {loading ? (
                    <Center py={12}>
                        <Spinner size="lg" color="brand.500" />
                    </Center>
                ) : bookings.length === 0 ? (
                    <Box
                        bg="white"
                        p={10}
                        rounded="3xl"
                        textAlign="center"
                        border="1px solid"
                        borderColor="gray.100"
                    >
                        <Text color="gray.600" fontWeight="600" mb={2}>
                            {t("noSessionsYet")}
                        </Text>
                        <Button
                            variant="primary"
                            rounded="full"
                            mt={3}
                            onClick={() => navigate("/user/book-slot")}
                        >
                            {t("bookFirstSession")}
                        </Button>
                    </Box>
                ) : (
                    <SessionTable
                        bookings={bookings}
                        onViewDetails={(b) => setSelectedBooking(b)}
                        onPickSlot={handlePickSlot}
                        onGiveFeedback={handleOpenFeedback}
                    />
                )}
            </Box>

            {/* ================= BOOKING DETAILS MODAL ================= */}
            <Modal
                isOpen={Boolean(selectedBooking)}
                onClose={() => setSelectedBooking(null)}
                isCentered
                size="lg"
            >
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>{t("sessionDetails")}</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        {selectedBooking && (
                            <Grid templateColumns="130px 1fr" gap={3} fontSize="sm">
                                <Text fontWeight="600" color="gray.500">Status:</Text>
                                <Box>
                                    <Badge colorScheme={
                                        selectedBooking.status === "Approved"
                                            ? "green"
                                            : selectedBooking.status === "Rejected"
                                            ? "red"
                                            : selectedBooking.status === "Completed"
                                            ? "purple"
                                            : "yellow"
                                    }>
                                        {selectedBooking.status}
                                    </Badge>
                                </Box>

                                <Text fontWeight="600" color="gray.500">{t("issueType")}:</Text>
                                <Text>{selectedBooking.issueType}</Text>

                                <Text fontWeight="600" color="gray.500">{t("counsellingMode")}:</Text>
                                <Text>{selectedBooking.counsellingMode}</Text>

                                <Text fontWeight="600" color="gray.500">Fee:</Text>
                                <Text>{selectedBooking.isFree ? "Free Intro Offer" : `₹${selectedBooking.payment?.amount || 0}`}</Text>

                                {(selectedBooking.scheduledDateTime || selectedBooking.calendlyEventUri) && (
                                    <>
                                        <Text fontWeight="600" color="gray.500">Scheduled:</Text>
                                        <Text fontWeight="600" color="brand.700">
                                            {selectedBooking.scheduledDateTime
                                                ? new Date(selectedBooking.scheduledDateTime).toLocaleString("en-IN", {
                                                      dateStyle: "medium",
                                                      timeStyle: "short",
                                                  })
                                                : "Booked via Calendly (see email invite)"}
                                        </Text>
                                    </>
                                )}

                                {selectedBooking.status === "Approved" &&
                                    selectedBooking.meetingLink &&
                                    !isMeetingFinished(selectedBooking) && (
                                    <>
                                        <Text fontWeight="600" color="gray.500">Meeting Link:</Text>
                                        <Button
                                            as="a"
                                            href={selectedBooking.meetingLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            size="xs"
                                            colorScheme="green"
                                            w="fit-content"
                                            leftIcon={<Icon as={FaVideo} />}
                                        >
                                            {t("joinGoogleMeet")}
                                        </Button>
                                    </>
                                )}

                                {selectedBooking.feedback?.rating && (
                                    <>
                                        <Text fontWeight="600" color="gray.500">Your Feedback:</Text>
                                        <Box>
                                            <Text fontWeight="700" color="#D97706">
                                                ⭐ {selectedBooking.feedback.rating}/5
                                            </Text>
                                            {selectedBooking.feedback.comment && (
                                                <Text fontSize="xs" color="gray.600" mt={0.5}>
                                                    {selectedBooking.feedback.comment}
                                                </Text>
                                            )}
                                        </Box>
                                    </>
                                )}

                                {selectedBooking.adminComment && (
                                    <>
                                        <Text fontWeight="600" color="gray.500">
                                            {selectedBooking.status === "Rejected" ? "Rejection Reason:" : "Admin Note:"}
                                        </Text>
                                        <Text>{selectedBooking.adminComment}</Text>
                                    </>
                                )}
                            </Grid>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        <Button rounded="full" onClick={() => setSelectedBooking(null)}>
                            {t("close")}
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* ================= CALENDLY SLOT PICKER MODAL ================= */}
            <CalendlyModal
                isOpen={isCalendlyOpen}
                onClose={closeCalendly}
                booking={calendlyBooking}
                user={user}
                calendlyUrl={calendlyUrl}
                onScheduled={handleSlotSaved}
            />

            {/* ================= POST-MEETING FEEDBACK MODAL ================= */}
            <FeedbackModal
                isOpen={isFeedbackOpen}
                onClose={closeFeedback}
                booking={feedbackBooking}
                onSubmitted={handleFeedbackSubmitted}
            />

            <Footer />
        </Box>
    );
};

const StatBox = ({ label, value, color = "gray.800" }) => (
    <Box
        bg="white"
        p={{ base: 3.5, md: 5 }}
        rounded="2xl"
        shadow="sm"
        border="1px solid"
        borderColor="gray.100"
        textAlign={{ base: "center", sm: "left" }}
    >
        <Text fontSize={{ base: "xs", md: "sm" }} color="gray.500" fontWeight="500">
            {label}
        </Text>
        <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" color={color} mt={0.5}>
            {value}
        </Text>
    </Box>
);

export default UserDashboard;
