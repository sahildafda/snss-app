import { useEffect, useMemo, useRef, useState } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    Box,
    Text,
    VStack,
    Spinner,
    Center,
    Alert,
    AlertIcon,
    Button,
    useToast,
} from "@chakra-ui/react";
import api from "../services/api";

const CALENDLY_SCRIPT_SRC = "https://assets.calendly.com/assets/external/widget.js";

const buildBrandedCalendlyUrl = (rawUrl) => {
    if (!rawUrl) return "";
    try {
        const url = new URL(rawUrl);
        url.searchParams.set("hide_gdpr_banner", "1");
        url.searchParams.set("primary_color", "0d9488");
        url.searchParams.set("text_color", "0f172a");
        url.searchParams.set("background_color", "ffffff");
        return url.toString();
    } catch {
        return rawUrl;
    }
};

const CalendlyModal = ({ isOpen, onClose, booking, user, calendlyUrl, onScheduled }) => {
    const containerRef = useRef(null);
    const toast = useToast();
    const [loadingWidget, setLoadingWidget] = useState(true);
    const [savingSlot, setSavingSlot] = useState(false);

    const styledCalendlyUrl = useMemo(
        () => buildBrandedCalendlyUrl(calendlyUrl),
        [calendlyUrl]
    );

    const bookingRef = useRef(booking);
    const userRef = useRef(user);
    const onScheduledRef = useRef(onScheduled);
    const onCloseRef = useRef(onClose);

    useEffect(() => {
        bookingRef.current = booking;
        userRef.current = user;
        onScheduledRef.current = onScheduled;
        onCloseRef.current = onClose;
    }, [booking, user, onScheduled, onClose]);

    useEffect(() => {
        if (!isOpen || !styledCalendlyUrl) return;

        setLoadingWidget(true);
        let isMounted = true;

        const initWidget = () => {
            if (!isMounted || !containerRef.current || !window.Calendly) return;
            containerRef.current.innerHTML = "";
            window.Calendly.initInlineWidget({
                url: styledCalendlyUrl,
                parentElement: containerRef.current,
                prefill: {
                    name: userRef.current?.name || bookingRef.current?.user?.name || "",
                    email: userRef.current?.email || bookingRef.current?.user?.email || "",
                },
                utm: {
                    utmContent: bookingRef.current?._id || "",
                    utmSource: "sarthi-dashboard",
                },
            });
            setLoadingWidget(false);
        };

        const existingScript = document.querySelector(`script[src="${CALENDLY_SCRIPT_SRC}"]`);
        if (existingScript && window.Calendly) {
            setTimeout(initWidget, 100);
        } else {
            const script = existingScript || document.createElement("script");
            script.src = CALENDLY_SCRIPT_SRC;
            script.async = true;
            script.onload = () => initWidget();
            if (!existingScript) {
                document.body.appendChild(script);
            }
        }

        const handleMessage = async (e) => {
            if (e.origin !== "https://calendly.com") return;
            if (e.data?.event === "calendly.event_scheduled") {
                const eventUri = e.data?.payload?.event?.uri;
                const inviteeUri = e.data?.payload?.invitee?.uri;
                const currentBooking = bookingRef.current;
                if (!currentBooking?._id) return;

                try {
                    setSavingSlot(true);
                    const token = localStorage.getItem("token");
                    const res = await api.post(
                        `/bookings/${currentBooking._id}/calendly-scheduled`,
                        { eventUri, inviteeUri },
                        { headers: { Authorization: `Bearer ${token}` } }
                    );

                    toast({
                        title: "Slot Confirmed!",
                        description:
                            "Your session time & Google Meet link have been emailed to you.",
                        status: "success",
                        duration: 5000,
                        isClosable: true,
                    });

                    if (onScheduledRef.current) {
                        onScheduledRef.current(res.data.booking);
                    }
                    onCloseRef.current();
                } catch (err) {
                    toast({
                        title: "Slot booked on Calendly",
                        description:
                            err.response?.data?.message ||
                            "We received your booking; refreshing your dashboard.",
                        status: "info",
                    });
                    onCloseRef.current();
                } finally {
                    setSavingSlot(false);
                }
            }
        };

        window.addEventListener("message", handleMessage);
        return () => {
            isMounted = false;
            window.removeEventListener("message", handleMessage);
        };
    }, [isOpen, styledCalendlyUrl, toast]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size={{ base: "full", md: "6xl" }}
            isCentered
        >
            <ModalOverlay bg="blackAlpha.600" backdropFilter="blur(6px)" />
            <ModalContent
                maxW={{ base: "100vw", md: "1040px" }}
                w={{ base: "100vw", md: "94vw" }}
                m={{ base: 0, md: 4 }}
                rounded={{ base: "none", md: "2xl" }}
                overflow="hidden"
                boxShadow="2xl"
                bg="white"
            >
                <ModalHeader
                    py={4}
                    px={{ base: 4, md: 6 }}
                    bg="white"
                    borderBottom="1px solid"
                    borderColor="gray.100"
                >
                    <Text fontSize={{ base: "md", md: "lg" }} fontWeight="700" color="brand.700">
                        Pick Your Counselling Time Slot
                    </Text>
                    <Text fontSize="xs" color="gray.500" fontWeight="normal" mt={0.5}>
                        Select a date and time below. Your Google Meet link will be generated automatically.
                    </Text>
                </ModalHeader>
                <ModalCloseButton top={3.5} right={4} />

                <ModalBody p={0} bg="white" overflow="hidden">
                    {!calendlyUrl ? (
                        <VStack spacing={4} py={12} px={6} textAlign="center">
                            <Alert status="warning" rounded="xl" maxW="md">
                                <AlertIcon />
                                Calendly scheduling link is not configured yet. Please contact
                                our team on WhatsApp or wait for the admin to schedule your slot.
                            </Alert>
                            <Button onClick={onClose} colorScheme="teal" rounded="full">
                                Close
                            </Button>
                        </VStack>
                    ) : savingSlot ? (
                        <Center py={20} flexDirection="column" gap={4}>
                            <Spinner size="xl" color="brand.500" />
                            <Text fontWeight="600" color="gray.600">
                                Saving your slot & generating Google Meet link...
                            </Text>
                        </Center>
                    ) : (
                        <Box
                            position="relative"
                            w="100%"
                            h={{ base: "calc(100vh - 76px)", md: "690px" }}
                            maxH={{ base: "calc(100vh - 76px)", md: "82vh" }}
                            bg="white"
                        >
                            {loadingWidget && (
                                <Center position="absolute" inset={0} zIndex={1} bg="white">
                                    <Spinner size="lg" color="brand.500" />
                                </Center>
                            )}
                            <Box
                                ref={containerRef}
                                w="100%"
                                h="100%"
                                sx={{
                                    "& iframe": {
                                        width: "100% !important",
                                        height: "100% !important",
                                        border: "none",
                                    },
                                }}
                            />
                        </Box>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default CalendlyModal;
