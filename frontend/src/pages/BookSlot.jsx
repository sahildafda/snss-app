import {
    Box,
    Heading,
    Text,
    Input,
    Select,
    Textarea,
    Button,
    VStack,
    HStack,
    FormControl,
    FormLabel,
    SimpleGrid,
    Divider,
    FormErrorMessage,
    useToast,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalCloseButton,
    useDisclosure,
    Image,
    FormHelperText,
    Alert,
    AlertIcon,
    Badge,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";

const MotionBox = motion.create(Box);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const RequiredLabel = ({ children }) => (
    <FormLabel fontSize="sm" fontWeight="600">
        {children} <Text as="span" color="red.500">*</Text>
    </FormLabel>
);

const BookSlot = () => {
    const toast = useToast();
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [eligibility, setEligibility] = useState({
        isFreeEligible: false,
        remainingFreeSlots: 0,
        sessionFee: 2000,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    /* ================= SESSION ================= */
    const storedUser = localStorage.getItem("user");
    let user = null;
    try {
        user = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        user = null;
    }

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token || !user) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
            return;
        }

        api.get("/bookings/check-free", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => {
                setEligibility(res.data);
                setFormData((prev) => ({
                    ...prev,
                    amount: res.data.sessionFee ?? 2000,
                }));
            })
            .catch(() => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    /* ================= MODALS ================= */
    const {
        isOpen: isQRModalOpen,
        onOpen: openQRModal,
        onClose: closeQRModal,
    } = useDisclosure();

    const {
        isOpen: isPaymentModalOpen,
        onOpen: openPaymentModal,
        onClose: closePaymentModal,
    } = useDisclosure();

    const {
        isOpen: isSuccessModalOpen,
        onOpen: openSuccessModal,
        onClose: closeSuccessModal,
    } = useDisclosure();

    const getCurrentDateTime = () => {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const local = new Date(now.getTime() - offset * 60000);
        return local.toISOString().slice(0, 16);
    };

    /* ================= FORM ================= */
    const [formData, setFormData] = useState({
        fullName: user?.name || "",
        religion: "",
        caste: "",
        identityProofType: "Aadhar",
        identityProofNumber: "",
        issueType: "",
        partnerName: "",
        partnerAge: "",
        issueSince: "",
        amount: 2000,
        additionalNote: "",
        transactionId: "",
        paymentDateTime: getCurrentDateTime(),
        counsellingMode: "",
        identityProofImage: null,
        paymentScreenshot: null,
    });

    const [errors, setErrors] = useState({});

    /* ================= HANDLERS ================= */
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (errors[e.target.name]) {
            setErrors({ ...errors, [e.target.name]: undefined });
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        const name = e.target.name;

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast({ title: "Only image files allowed", status: "error" });
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            toast({ title: "File must be under 5MB", status: "error" });
            return;
        }

        setFormData({ ...formData, [name]: file });
        if (errors[name]) {
            setErrors({ ...errors, [name]: undefined });
        }
    };

    const validateBeforePayment = () => {
        const newErrors = {};

        if (!formData.fullName) newErrors.fullName = "Full name is required";
        if (!formData.religion) newErrors.religion = "Religion is required";
        if (!formData.caste) newErrors.caste = "Caste is required";
        if (!formData.identityProofNumber)
            newErrors.identityProofNumber = "Identity proof number is required";
        if (!formData.identityProofImage)
            newErrors.identityProofImage = "Identity proof image is required";
        if (!formData.issueType) newErrors.issueType = "Issue type is required";
        if (!formData.issueSince) newErrors.issueSince = "Issue duration is required";
        if (!formData.counsellingMode)
            newErrors.counsellingMode = "Counselling mode is required";

        if (formData.issueType === "Partner Issue" || formData.issueType === "Marriage Issue") {
            if (!formData.partnerName) newErrors.partnerName = "Partner name is required";
            if (!formData.partnerAge) newErrors.partnerAge = "Partner age is required";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            toast({
                title: "Please fill all required fields",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return false;
        }

        return true;
    };

    const handleSubmit = async (isFree = false) => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast({
                title: "Session expired",
                description: "Please login again",
                status: "warning",
            });
            navigate("/login");
            return;
        }

        const newErrors = {};
        if (!isFree) {
            if (!formData.transactionId?.trim())
                newErrors.transactionId = "Transaction ID is required";
            if (!formData.paymentDateTime)
                newErrors.paymentDateTime = "Payment date & time is required";
            if (!formData.paymentScreenshot)
                newErrors.paymentScreenshot = "Payment screenshot is required";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            toast({
                title: "Please complete payment details",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        try {
            setIsSubmitting(true);
            const data = new FormData();

            Object.keys(formData).forEach((key) => {
                if (formData[key]) {
                    if (key === "paymentDateTime") {
                        data.append(key, new Date(formData[key]).toISOString());
                    } else {
                        data.append(key, formData[key]);
                    }
                }
            });

            if (formData.issueType === "Partner Issue" || formData.issueType === "Marriage Issue") {
                data.append(
                    "partnerDetails",
                    JSON.stringify({
                        name: formData.partnerName,
                        age: formData.partnerAge,
                    })
                );
            }

            if (user?.id) {
                data.append("userId", user.id);
            }

            const response = await api.post("/bookings/create", data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            closePaymentModal();

            if (response.data.isFree) {
                toast({
                    title: "🎉 Free Session Booked!",
                    description: "You received a complimentary counselling session.",
                    status: "success",
                });
            }

            openSuccessModal();
        } catch (error) {
            toast({
                title: error.response?.data?.message || "Something went wrong",
                status: "error",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const checkFreeEligibility = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await api.get("/bookings/check-free", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setEligibility(res.data);
            return res.data.isFreeEligible;
        } catch {
            return false;
        }
    };

    return (
        <Box bg="#F6FAF9" minH="100vh">
            <Navbar user={user} />

            <MotionBox
                maxW="4xl"
                mx="auto"
                py={{ base: 6, md: 10 }}
                px={{ base: 4, md: 6 }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Box
                    bg="white"
                    p={{ base: 5, md: 8 }}
                    rounded="3xl"
                    shadow="md"
                    border="1px solid"
                    borderColor="gray.100"
                >
                    <HStack justify="space-between" wrap="wrap" gap={2} mb={4}>
                        <Box>
                            <Heading size={{ base: "md", md: "lg" }} color="gray.800">
                                {t("bookCounsellingTitle")}
                            </Heading>
                            <Text fontSize="sm" color="gray.500" mt={1}>
                                {t("bookCounsellingSub")}
                            </Text>
                        </Box>
                        <Badge
                            colorScheme={eligibility.isFreeEligible ? "green" : "teal"}
                            px={3.5}
                            py={1.5}
                            rounded="full"
                            fontSize="sm"
                        >
                            {eligibility.isFreeEligible
                                ? "FREE First Session"
                                : `Session Fee: ₹${eligibility.sessionFee}`}
                        </Badge>
                    </HStack>

                    {eligibility.isFreeEligible && (
                        <Alert status="success" rounded="2xl" mb={6}>
                            <AlertIcon />
                            <Text fontSize="sm">
                                Congratulations! You are eligible for a <strong>FREE first counselling session</strong> ({eligibility.remainingFreeSlots} slots left). No payment required!
                            </Text>
                        </Alert>
                    )}

                    <VStack spacing={6} align="stretch">
                        {/* SECTION 1: PERSONAL */}
                        <Box>
                            <Text fontSize="xs" fontWeight="700" color="brand.600" textTransform="uppercase" letterSpacing="wider" mb={3}>
                                {t("personalBg")}
                            </Text>
                            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                                <FormControl isInvalid={errors.fullName}>
                                    <RequiredLabel>Full Name</RequiredLabel>
                                    <Input
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.fullName}</FormErrorMessage>
                                </FormControl>

                                <FormControl isInvalid={errors.religion}>
                                    <RequiredLabel>Religion</RequiredLabel>
                                    <Input
                                        name="religion"
                                        placeholder="e.g. Hindu"
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.religion}</FormErrorMessage>
                                </FormControl>

                                <FormControl isInvalid={errors.caste}>
                                    <RequiredLabel>Caste / Community</RequiredLabel>
                                    <Input
                                        name="caste"
                                        placeholder="Enter caste"
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.caste}</FormErrorMessage>
                                </FormControl>
                            </SimpleGrid>
                        </Box>

                        <Divider />

                        {/* SECTION 2: IDENTITY */}
                        <Box>
                            <Text fontSize="xs" fontWeight="700" color="brand.600" textTransform="uppercase" letterSpacing="wider" mb={3}>
                                {t("identityVerif")}
                            </Text>
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                                <FormControl>
                                    <RequiredLabel>Identity Proof Type</RequiredLabel>
                                    <Select
                                        name="identityProofType"
                                        value={formData.identityProofType}
                                        onChange={handleChange}
                                    >
                                        <option value="Aadhar">Aadhar</option>
                                        <option value="PAN">PAN</option>
                                        <option value="Passport">Passport</option>
                                        <option value="Voter ID">Voter ID</option>
                                        <option value="Driving License">Driving License</option>
                                    </Select>
                                </FormControl>

                                <FormControl isInvalid={errors.identityProofNumber}>
                                    <RequiredLabel>Identity Proof Number</RequiredLabel>
                                    <Input
                                        name="identityProofNumber"
                                        placeholder="Document number"
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.identityProofNumber}</FormErrorMessage>
                                </FormControl>
                            </SimpleGrid>

                            <FormControl isInvalid={errors.identityProofImage} mt={4}>
                                <RequiredLabel>Upload Identity Proof Image</RequiredLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    name="identityProofImage"
                                    pt={2}
                                    onChange={handleFileChange}
                                />
                                {formData.identityProofImage && (
                                    <Text fontSize="xs" color="brand.600" mt={1} fontWeight="600">
                                        Selected: {formData.identityProofImage.name}
                                    </Text>
                                )}
                                <FormHelperText>
                                    JPG/PNG under 5MB. Kept strictly confidential for verification only.
                                </FormHelperText>
                                <FormErrorMessage>{errors.identityProofImage}</FormErrorMessage>
                            </FormControl>
                        </Box>

                        <Divider />

                        {/* SECTION 3: ISSUE & MODE */}
                        <Box>
                            <Text fontSize="xs" fontWeight="700" color="brand.600" textTransform="uppercase" letterSpacing="wider" mb={3}>
                                {t("issueDetails")}
                            </Text>
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                                <FormControl isInvalid={errors.issueType}>
                                    <RequiredLabel>Issue Type</RequiredLabel>
                                    <Select name="issueType" onChange={handleChange} value={formData.issueType}>
                                        <option value="">Select issue category</option>
                                        <option value="Partner Issue">Partner Issue</option>
                                        <option value="Marriage Issue">Marriage Issue</option>
                                        <option value="Family Issue">Family Issue</option>
                                        <option value="Personal Stress">Personal Stress</option>
                                        <option value="Other">Other</option>
                                    </Select>
                                    <FormErrorMessage>{errors.issueType}</FormErrorMessage>
                                </FormControl>

                                <FormControl isInvalid={errors.counsellingMode}>
                                    <RequiredLabel>Counselling Mode</RequiredLabel>
                                    <Select
                                        name="counsellingMode"
                                        onChange={handleChange}
                                        value={formData.counsellingMode}
                                    >
                                        <option value="">Select mode</option>
                                        <option value="Online">Online (Google Meet)</option>
                                        <option value="Offline">Offline (Navsari Office)</option>
                                    </Select>
                                    <FormErrorMessage>{errors.counsellingMode}</FormErrorMessage>
                                </FormControl>
                            </SimpleGrid>

                            {(formData.issueType === "Partner Issue" ||
                                formData.issueType === "Marriage Issue") && (
                                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mt={4}>
                                    <FormControl isInvalid={errors.partnerName}>
                                        <RequiredLabel>Partner Name</RequiredLabel>
                                        <Input
                                            name="partnerName"
                                            placeholder="Partner's full name"
                                            onChange={handleChange}
                                        />
                                        <FormErrorMessage>{errors.partnerName}</FormErrorMessage>
                                    </FormControl>

                                    <FormControl isInvalid={errors.partnerAge}>
                                        <RequiredLabel>Partner Age</RequiredLabel>
                                        <Input
                                            type="number"
                                            name="partnerAge"
                                            placeholder="Age in years"
                                            onChange={handleChange}
                                        />
                                        <FormErrorMessage>{errors.partnerAge}</FormErrorMessage>
                                    </FormControl>
                                </SimpleGrid>
                            )}

                            <FormControl isInvalid={errors.issueSince} mt={4}>
                                <RequiredLabel>Issue Since</RequiredLabel>
                                <Input
                                    name="issueSince"
                                    placeholder="e.g. 6 months / 2 years"
                                    onChange={handleChange}
                                />
                                <FormErrorMessage>{errors.issueSince}</FormErrorMessage>
                            </FormControl>

                            <FormControl mt={4}>
                                <FormLabel fontSize="sm" fontWeight="600">
                                    Explain issue in brief
                                </FormLabel>
                                <Textarea
                                    name="additionalNote"
                                    rounded="xl"
                                    rows={4}
                                    placeholder="Share anything that helps our counsellor prepare..."
                                    onChange={handleChange}
                                />
                            </FormControl>
                        </Box>

                        <Box bg="teal.50" p={4} rounded="2xl" border="1px solid" borderColor="teal.100">
                            <Text fontSize="xs" color="teal.900" lineHeight="1.7">
                                <strong>Please Note:</strong>
                                <br />• Counselling sessions are conducted in <strong>Hindi or Gujarati</strong> only.
                                <br />• For <strong>Online</strong> sessions, once approved by Admin, you can pick your preferred slot via Calendly and get an automatic Google Meet link.
                                <br />• For <strong>Offline</strong> sessions, location is our Navsari office and timing is confirmed upon approval.
                            </Text>
                        </Box>

                        <Button
                            mt={2}
                            type="button"
                            size="lg"
                            variant="primary"
                            rounded="full"
                            isLoading={isSubmitting}
                            loadingText="Processing..."
                            isDisabled={isSubmitting}
                            onClick={async () => {
                                if (!validateBeforePayment()) return;
                                const eligible = await checkFreeEligibility();
                                if (eligible) {
                                    handleSubmit(true);
                                } else {
                                    openQRModal();
                                }
                            }}
                        >
                            {eligibility.isFreeEligible
                                ? "Submit Free Booking"
                                : `Proceed to Pay ₹${eligibility.sessionFee}`}
                        </Button>
                    </VStack>
                </Box>
            </MotionBox>

            {/* QR MODAL */}
            <Modal isOpen={isQRModalOpen} onClose={closeQRModal} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader textAlign="center">
                        Scan & Pay ₹{eligibility.sessionFee}
                    </ModalHeader>
                    <ModalCloseButton />
                    <ModalBody textAlign="center">
                        <Text mb={4} fontSize="sm" color="gray.600">
                            Scan the UPI QR code below and pay <strong>₹{eligibility.sessionFee}</strong>, then click "I Have Paid".
                        </Text>
                        <Image
                            src="/qr-code.jpeg"
                            alt="UPI QR Code"
                            mx="auto"
                            boxSize="240px"
                            rounded="xl"
                            border="1px solid"
                            borderColor="gray.200"
                        />
                    </ModalBody>
                    <ModalFooter justifyContent="center">
                        <Button
                            variant="primary"
                            rounded="full"
                            px={8}
                            onClick={() => {
                                closeQRModal();
                                openPaymentModal();
                            }}
                        >
                            I Have Paid
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* PAYMENT MODAL */}
            <Modal isOpen={isPaymentModalOpen} onClose={closePaymentModal} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Enter Payment Details</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4}>
                            <FormControl isInvalid={errors.transactionId}>
                                <FormLabel fontSize="sm" fontWeight="600">
                                    UPI / Transaction ID *
                                </FormLabel>
                                <Input
                                    name="transactionId"
                                    placeholder="Enter UTR / Transaction ID"
                                    onChange={handleChange}
                                />
                                <FormErrorMessage>{errors.transactionId}</FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.paymentDateTime}>
                                <FormLabel fontSize="sm" fontWeight="600">
                                    Payment Date & Time *
                                </FormLabel>
                                <Input
                                    type="datetime-local"
                                    name="paymentDateTime"
                                    onChange={handleChange}
                                    value={formData.paymentDateTime}
                                />
                                <FormErrorMessage>{errors.paymentDateTime}</FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.paymentScreenshot}>
                                <FormLabel fontSize="sm" fontWeight="600">
                                    Upload Payment Screenshot *
                                </FormLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    name="paymentScreenshot"
                                    pt={2}
                                    onChange={handleFileChange}
                                />
                                {formData.paymentScreenshot && (
                                    <Text fontSize="xs" color="brand.600" mt={1} fontWeight="600">
                                        Selected: {formData.paymentScreenshot.name}
                                    </Text>
                                )}
                                <FormErrorMessage>{errors.paymentScreenshot}</FormErrorMessage>
                            </FormControl>
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            variant="primary"
                            w="100%"
                            rounded="full"
                            onClick={() => handleSubmit(false)}
                            isLoading={isSubmitting}
                            loadingText="Submitting..."
                            isDisabled={isSubmitting}
                        >
                            Submit Booking
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* SUCCESS MODAL */}
            <Modal isOpen={isSuccessModalOpen} onClose={closeSuccessModal} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" textAlign="center" p={6} mx={4}>
                    <ModalHeader color="green.500">🎉 Booking Submitted!</ModalHeader>
                    <ModalBody>
                        <Text fontSize="md" mb={3} fontWeight="500">
                            Your counselling request has been received.
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                            Once approved by our team, you’ll receive an email and can pick your session slot right from your Dashboard.
                        </Text>
                    </ModalBody>
                    <ModalFooter justifyContent="center">
                        <Button
                            variant="primary"
                            rounded="full"
                            px={8}
                            onClick={() => {
                                closeSuccessModal();
                                navigate("/user/dashboard");
                            }}
                        >
                            Go to Dashboard
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <Footer />
        </Box>
    );
};

export default BookSlot;
