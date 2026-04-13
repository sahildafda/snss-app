import {
    Box,
    Heading,
    Text,
    Input,
    Select,
    Textarea,
    Button,
    VStack,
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
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

const MotionBox = motion.create(Box);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const RequiredLabel = ({ children }) => (
    <FormLabel>
        {children} <Text as="span" color="red.500">*</Text>
    </FormLabel>
);

const BookSlot = () => {
    const toast = useToast();
    const navigate = useNavigate();
    const [isFreeEligible, setIsFreeEligible] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    /* ================= SESSION ================= */
    const storedUser = localStorage.getItem("user");
    const user = storedUser ? JSON.parse(storedUser) : null;

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token || !user) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login", { replace: true });
        }
    }, [navigate, user]);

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
        fullName: "",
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

    /* Auto-fill name from session */
    useEffect(() => {
        if (user?.name) {
            setFormData((prev) => ({
                ...prev,
                fullName: user.name,
            }));
        }
    }, []);

    /* ================= HANDLERS ================= */
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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
    };

    const validateBeforePayment = () => {
        const newErrors = {};

        if (!formData.fullName)
            newErrors.fullName = "Full name is required";

        if (!formData.religion)
            newErrors.religion = "Religion is required";

        if (!formData.caste)
            newErrors.caste = "Caste is required";

        if (!formData.identityProofNumber)
            newErrors.identityProofNumber = "Identity proof number is required";

        if (!formData.identityProofImage)
            newErrors.identityProofImage = "Identity proof image is required";

        if (!formData.issueType)
            newErrors.issueType = "Issue type is required";

        if (!formData.issueSince)
            newErrors.issueSince = "Issue duration is required";

        if (!formData.counsellingMode)
            newErrors.counsellingMode = "Counselling mode is required";

        // Partner validation (only if selected)
        if (formData.issueType === "Partner Issue") {
            if (!formData.partnerName)
                newErrors.partnerName = "Partner name is required";

            if (!formData.partnerAge)
                newErrors.partnerAge = "Partner age is required";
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

        // Only validate payment if NOT free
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
                        data.append(
                            key,
                            new Date(formData[key]).toISOString()
                        );
                    } else {
                        data.append(key, formData[key]);
                    }
                }
            });

            if (formData.issueType === "Partner Issue") {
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

            setIsFreeEligible(res.data.isFreeEligible);
            return res.data.isFreeEligible;
        } catch (error) {
            return false;
        }
    };

    return (
        <Box bg="#f7fafc" minH="100vh">
            <Navbar user={user} />

            <MotionBox
                maxW="5xl"
                mx="auto"
                py={10}
                px={6}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Box bg="white" p={8} rounded="3xl" shadow="lg">
                    <Heading size="lg" mb={6}>
                        Book Counselling Session 🌿
                    </Heading>

                    <VStack spacing={6} align="stretch">
                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                            <FormControl isInvalid={errors.fullName}>
                                <RequiredLabel>Full Name</RequiredLabel>
                                <Input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                />
                                <FormErrorMessage>
                                    {errors.fullName}
                                </FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.religion}>
                                <RequiredLabel>Religion</RequiredLabel>
                                <Input name="religion" onChange={handleChange} />
                                <FormErrorMessage>{errors.religion}</FormErrorMessage>
                            </FormControl>


                            <FormControl isInvalid={errors.caste}>
                                <RequiredLabel>Caste</RequiredLabel>
                                <Input name="caste" onChange={handleChange} />
                                <FormErrorMessage>{errors.caste}</FormErrorMessage>
                            </FormControl>

                        </SimpleGrid>

                        <Divider />
                        <Heading size="sm">Identity Details</Heading>

                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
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
                                <Input name="identityProofNumber" onChange={handleChange} />
                                <FormErrorMessage>{errors.identityProofNumber}</FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.identityProofImage}>
                                <RequiredLabel>Upload Identity Proof</RequiredLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    name="identityProofImage"
                                    onChange={handleFileChange}
                                />
                                <FormHelperText>
                                    Only image files (JPG, PNG, etc.) are allowed.
                                </FormHelperText>

                                <FormHelperText color="green.500">
                                    Your data is safe with us and will not be shared.
                                </FormHelperText>

                                <FormErrorMessage>
                                    {errors.identityProofImage}
                                </FormErrorMessage>
                            </FormControl>
                        </SimpleGrid>

                        <Divider />
                        <Heading size="sm">Issue Details</Heading>

                        <FormControl isInvalid={errors.issueType}>
                            <RequiredLabel>Issue Type</RequiredLabel>
                            <Select name="issueType" onChange={handleChange}>
                                <option value="">Select</option>
                                <option value="Partner Issue">Partner Issue</option>
                                <option value="Family Issue">Family Issue</option>
                                <option value="Personal Stress">Personal Stress</option>
                                <option value="Other">Other</option>
                            </Select>
                            <FormErrorMessage>{errors.issueType}</FormErrorMessage>
                        </FormControl>

                        {formData.issueType === "Partner Issue" && (
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                                <FormControl isInvalid={errors.partnerName}>
                                    <Input
                                        name="partnerName"
                                        placeholder="Partner Name"
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.partnerName}</FormErrorMessage>
                                </FormControl>

                                <FormControl isInvalid={errors.partnerAge}>
                                    <Input
                                        type="number"
                                        name="partnerAge"
                                        placeholder="Partner Age"
                                        onChange={handleChange}
                                    />
                                    <FormErrorMessage>{errors.partnerAge}</FormErrorMessage>
                                </FormControl>

                            </SimpleGrid>
                        )}

                        <FormControl isInvalid={errors.issueSince}>
                            <RequiredLabel>Issue Since</RequiredLabel>
                            <Input name="issueSince" onChange={handleChange} />
                            <FormErrorMessage>{errors.issueSince}</FormErrorMessage>
                        </FormControl>

                        <FormControl>
                            <FormLabel>Explain issue in brief</FormLabel>
                            <Textarea
                                name="additionalNote"
                                onChange={handleChange}
                            />
                        </FormControl>

                        <FormControl isInvalid={errors.counsellingMode}>
                            <RequiredLabel>Counselling Mode</RequiredLabel>
                            <Select name="counsellingMode" onChange={handleChange}>
                                <option value="">Select</option>
                                <option value="Online">Online</option>
                                <option value="Offline">Offline</option>
                            </Select>
                            <FormErrorMessage>{errors.counsellingMode}</FormErrorMessage>
                        </FormControl>

                        <Text fontSize="sm" color="gray.500" mt={2}>
                            Note: <br />
                            Counselling sessions are conducted in Hindi or Gujarati only. <br />
                            Offline session's location will be our address and time will be decided based on Counsellors availability.
                        </Text>

                        <Button
                            mt={6}
                            type="button"
                            size="lg"
                            colorScheme="teal"
                            rounded="full"
                            isLoading={isSubmitting}
                            loadingText="Processing..."
                            isDisabled={isSubmitting}
                            onClick={async () => {
                                if (!validateBeforePayment()) return;

                                const eligible = await checkFreeEligibility();

                                if (eligible) {
                                    // Direct booking (no payment)
                                    handleSubmit(eligible);
                                } else {
                                    setIsFreeEligible(false);
                                    openQRModal();
                                }
                            }}
                        >
                            Proceed to Payment
                        </Button>
                    </VStack>
                </Box>
            </MotionBox>

            {/* QR MODAL */}
            <Modal isOpen={isQRModalOpen} onClose={closeQRModal} isCentered>
                <ModalOverlay />
                <ModalContent rounded="2xl">
                    <ModalHeader textAlign="center">Scan & Pay</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody textAlign="center">
                        <Text mb={4}>Scan the QR code to pay.</Text>
                        <Image
                            src="/qr-code.jpeg"
                            alt="QR"
                            mx="auto"
                            boxSize="250px"
                        />
                    </ModalBody>
                    <ModalFooter justifyContent="center">
                        <Button
                            colorScheme="teal"
                            rounded="full"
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
            <Modal
                isOpen={isPaymentModalOpen}
                onClose={closePaymentModal}
                isCentered
            >
                <ModalOverlay />
                <ModalContent rounded="2xl">
                    <ModalHeader>Enter Payment Details</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4}>
                            <FormControl isInvalid={errors.transactionId}>
                                <FormLabel>Transaction ID</FormLabel>
                                <Input
                                    name="transactionId"
                                    placeholder="Transaction ID"
                                    onChange={handleChange}
                                />
                                <FormErrorMessage>
                                    {errors.transactionId}
                                </FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.paymentDateTime}>
                                <FormLabel>Payment Date & Time</FormLabel>
                                <Input
                                    type="datetime-local"
                                    name="paymentDateTime"
                                    onChange={handleChange}
                                    value={formData.paymentDateTime}
                                />
                                <FormErrorMessage>
                                    {errors.paymentDateTime}
                                </FormErrorMessage>
                            </FormControl>

                            <FormControl isInvalid={errors.paymentScreenshot}>
                                <FormLabel>Upload Payment Screenshot</FormLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    name="paymentScreenshot"
                                    onChange={handleFileChange}
                                />
                                <FormErrorMessage>
                                    {errors.paymentScreenshot}
                                </FormErrorMessage>
                            </FormControl>
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button
                            colorScheme="teal"
                            w="100%"
                            rounded="full"
                            onClick={handleSubmit}
                            isLoading={isSubmitting}
                            loadingText="Processing..."
                            isDisabled={isSubmitting}
                        >
                            Submit Booking
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* SUCCESS MODAL */}
            <Modal
                isOpen={isSuccessModalOpen}
                onClose={closeSuccessModal}
                isCentered
            >
                <ModalOverlay />
                <ModalContent rounded="2xl" textAlign="center" p={6}>
                    <ModalHeader color="green.500">
                        🎉 Booking Successful
                    </ModalHeader>
                    <ModalBody>
                        <Text fontSize="lg" mb={4}>
                            Your slot has been booked successfully.
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                            Our team will contact you soon.
                        </Text>
                    </ModalBody>
                    <ModalFooter justifyContent="center">
                        <Button
                            colorScheme="teal"
                            rounded="full"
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

            {/* Footer */}
            <Footer />
        </Box>
    );
};

export default BookSlot;