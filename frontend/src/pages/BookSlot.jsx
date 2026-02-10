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
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

const MotionBox = motion.create(Box);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const BookSlot = () => {
    const toast = useToast();
    const navigate = useNavigate();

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
        amount: 500,
        additionalNote: "",
        transactionId: "",
        paymentDateTime: "",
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
    }, [user]);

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
        if (!formData.fullName) newErrors.fullName = "Required";
        if (!formData.identityProofImage)
            newErrors.identityProofImage = "Identity proof required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        const newErrors = {};
        if (!formData.transactionId)
            newErrors.transactionId = "Transaction ID required";
        if (!formData.paymentDateTime)
            newErrors.paymentDateTime = "Payment date required";
        if (!formData.paymentScreenshot)
            newErrors.paymentScreenshot = "Payment screenshot required";

        setErrors(newErrors);
        if (Object.keys(newErrors).length > 0) return;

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

        try {
            const data = new FormData();

            Object.keys(formData).forEach((key) => {
                if (formData[key]) data.append(key, formData[key]);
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

            await api.post("/bookings/create", data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            closePaymentModal();
            openSuccessModal();
        } catch (error) {
            toast({
                title: error.response?.data?.message || "Something went wrong",
                status: "error",
            });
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
                                <FormLabel>Full Name</FormLabel>
                                <Input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                />
                                <FormErrorMessage>
                                    {errors.fullName}
                                </FormErrorMessage>
                            </FormControl>

                            <FormControl>
                                <FormLabel>Religion</FormLabel>
                                <Input name="religion" onChange={handleChange} />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Caste</FormLabel>
                                <Input name="caste" onChange={handleChange} />
                            </FormControl>
                        </SimpleGrid>

                        <Divider />
                        <Heading size="sm">Identity Details</Heading>

                        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                            <FormControl>
                                <FormLabel>Identity Proof Type</FormLabel>
                                <Select
                                    name="identityProofType"
                                    value={formData.identityProofType}
                                    onChange={handleChange}
                                >
                                    <option value="Aadhar">Aadhar</option>
                                    <option value="PAN">PAN</option>
                                    <option value="Passport">Passport</option>
                                </Select>
                            </FormControl>

                            <FormControl>
                                <FormLabel>Identity Proof Number</FormLabel>
                                <Input
                                    name="identityProofNumber"
                                    onChange={handleChange}
                                />
                            </FormControl>

                            <FormControl isInvalid={errors.identityProofImage}>
                                <FormLabel>Upload Identity Proof</FormLabel>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    name="identityProofImage"
                                    onChange={handleFileChange}
                                />
                                <FormErrorMessage>
                                    {errors.identityProofImage}
                                </FormErrorMessage>
                            </FormControl>
                        </SimpleGrid>

                        <Divider />
                        <Heading size="sm">Issue Details</Heading>

                        <FormControl>
                            <FormLabel>Issue Type</FormLabel>
                            <Select name="issueType" onChange={handleChange}>
                                <option value="">Select</option>
                                <option value="Partner Issue">Partner Issue</option>
                                <option value="Family Issue">Family Issue</option>
                                <option value="Personal Stress">Personal Stress</option>
                                <option value="Other">Other</option>
                            </Select>
                        </FormControl>

                        {formData.issueType === "Partner Issue" && (
                            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                                <Input
                                    name="partnerName"
                                    placeholder="Partner Name"
                                    onChange={handleChange}
                                />
                                <Input
                                    type="number"
                                    name="partnerAge"
                                    placeholder="Partner Age"
                                    onChange={handleChange}
                                />
                            </SimpleGrid>
                        )}

                        <FormControl>
                            <FormLabel>Issue Since</FormLabel>
                            <Input name="issueSince" onChange={handleChange} />
                        </FormControl>

                        <FormControl>
                            <FormLabel>Additional Notes</FormLabel>
                            <Textarea
                                name="additionalNote"
                                onChange={handleChange}
                            />
                        </FormControl>

                        <FormControl>
                            <FormLabel>Counselling Mode</FormLabel>
                            <Select
                                name="counsellingMode"
                                onChange={handleChange}
                            >
                                <option value="">Select</option>
                                <option value="Online">Online</option>
                                <option value="Offline">Offline</option>
                            </Select>
                        </FormControl>

                        <Button
                            mt={6}
                            size="lg"
                            colorScheme="teal"
                            rounded="full"
                            onClick={() =>
                                validateBeforePayment() && openQRModal()
                            }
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
                            src="/qr-code.png"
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
                            <Input
                                name="transactionId"
                                placeholder="Transaction ID"
                                onChange={handleChange}
                            />
                            <Input
                                type="datetime-local"
                                name="paymentDateTime"
                                onChange={handleChange}
                            />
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
        </Box>
    );
};

export default BookSlot;