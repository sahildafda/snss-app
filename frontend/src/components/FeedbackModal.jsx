import { useState } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalCloseButton,
    VStack,
    HStack,
    Text,
    Textarea,
    Button,
    IconButton,
    Badge,
    useToast,
} from "@chakra-ui/react";
import { FaStar } from "react-icons/fa";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const RATING_LABELS = ["", "Needs Improvement", "Fair", "Good", "Very Good", "Excellent"];

const FeedbackModal = ({ isOpen, onClose, booking, onSubmitted }) => {
    const { t } = useLanguage();
    const toast = useToast();
    const [rating, setRating] = useState(5);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const activeRating = hoverRating || rating;

    const handleSubmit = async () => {
        if (!booking?._id) return;
        try {
            setSubmitting(true);
            const token = localStorage.getItem("token");
            const res = await api.post(
                `/bookings/${booking._id}/feedback`,
                { rating, comment },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast({
                title: t("feedbackThanks"),
                description: res.data.message,
                status: "success",
                duration: 4000,
                isClosable: true,
            });

            if (onSubmitted) {
                onSubmitted(res.data.booking);
            }
            setComment("");
            onClose();
        } catch (err) {
            toast({
                title: err.response?.data?.message || "Failed to submit feedback",
                status: "error",
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
            <ModalOverlay backdropFilter="blur(5px)" />
            <ModalContent rounded="2xl" mx={4}>
                <ModalHeader pb={1}>
                    <Text fontSize="lg" fontWeight="700" color="brand.700">
                        {t("feedbackModalTitle")}
                    </Text>
                </ModalHeader>
                <ModalCloseButton />

                <ModalBody pt={2}>
                    <VStack spacing={4} align="stretch">
                        <Text fontSize="sm" color="gray.600">
                            {t("feedbackModalSub")}
                        </Text>

                        {booking && (
                            <HStack bg="teal.50" p={3} rounded="xl" justify="space-between">
                                <Text fontSize="xs" fontWeight="700" color="brand.800">
                                    {booking.issueType} ({booking.counsellingMode})
                                </Text>
                                {booking.scheduledDateTime && (
                                    <Badge colorScheme="teal" rounded="full" fontSize="10px">
                                        {new Date(booking.scheduledDateTime).toLocaleDateString("en-IN")}
                                    </Badge>
                                )}
                            </HStack>
                        )}

                        <VStack spacing={2} py={2}>
                            <Text fontSize="xs" fontWeight="700" color="gray.500" textTransform="uppercase">
                                {t("feedbackRatingLabel")}
                            </Text>
                            <HStack spacing={2}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <IconButton
                                        key={star}
                                        aria-label={`Rate ${star} stars`}
                                        icon={<FaStar size={26} />}
                                        variant="ghost"
                                        color={star <= activeRating ? "#F59E0B" : "gray.300"}
                                        _hover={{ bg: "yellow.50", transform: "scale(1.1)" }}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                    />
                                ))}
                            </HStack>
                            <Text fontSize="sm" fontWeight="700" color="#D97706">
                                {RATING_LABELS[activeRating]} ({activeRating}/5)
                            </Text>
                        </VStack>

                        <VStack align="stretch" spacing={1.5}>
                            <Text fontSize="xs" fontWeight="600" color="gray.600">
                                {t("feedbackCommentLabel")}
                            </Text>
                            <Textarea
                                rounded="xl"
                                rows={3}
                                placeholder={t("feedbackPlaceholder")}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                        </VStack>
                    </VStack>
                </ModalBody>

                <ModalFooter gap={2}>
                    <Button variant="ghost" rounded="full" onClick={onClose}>
                        {t("skipForNow")}
                    </Button>
                    <Button
                        variant="primary"
                        rounded="full"
                        px={6}
                        isLoading={submitting}
                        onClick={handleSubmit}
                    >
                        {t("submitFeedback")}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default FeedbackModal;
