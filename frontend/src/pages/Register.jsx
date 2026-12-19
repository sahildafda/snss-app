import { useState, useEffect } from "react";
import {
    Box,
    Stack,
    Input,
    Button,
    Checkbox,
    Text,
    HStack,
    Progress,
    useToast,
    Flex,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    PinInput,
    PinInputField,
    FormControl,
    FormLabel
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import SeoHead from "../components/SeoHead";
import { FaMale, FaFemale } from "react-icons/fa";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const Register = () => {
    const [step, setStep] = useState(1);
    const toast = useToast();
    const { t } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [isOtpOpen, setIsOtpOpen] = useState(false);
    const [otp, setOtp] = useState("");
    const [pendingPayload, setPendingPayload] = useState(null);

    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        mobile: "",
        gender: "",
        dob: "",
        street: "",
        city: "",
        pincode: "",
        state: "",
        password: "",
        confirmPassword: "",
        terms: false,
    });

    useEffect(() => {
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (token && user) {
            const parsedUser = JSON.parse(user);

            if (parsedUser.role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            } else {
                navigate("/user/dashboard", { replace: true });
            }
        }
    }, [navigate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const nextStep = () => {
        if (
            (step === 1 &&
                (!form.fullName || !form.email || !form.mobile || !form.dob)) ||
            (step === 2 &&
                (!form.street || !form.city || !form.pincode || !form.state))
        ) {
            return toast({
                title: "Please complete required fields",
                status: "error",
                position: "top",
            });
        }
        setStep(step + 1);
    };

    const isStep1Valid =
        form.fullName && form.email && form.mobile && form.dob && form.gender;

    const isStep2Valid =
        form.street && form.city && form.pincode && form.state;

    const isStep3Valid =
        form.password &&
        form.confirmPassword &&
        form.password === form.confirmPassword;

    const submit = async () => {
        if (form.password !== form.confirmPassword) {
            return toast({
                title: "Password mismatch",
                status: "error",
                position: "top",
            });
        }

        const payload = {
            name: form.fullName.trim(),
            email: form.email.trim().toLowerCase(),
            mobileNumber: form.mobile.trim(),
            gender: form.gender,
            dob: form.dob,
            address: form.street.trim(),
            landmark: "",
            pincode: form.pincode.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            password: form.password,
            confirmPassword: form.confirmPassword,
        };

        try {
            setLoading(true);

            await api.post("/auth/register/initiate", {
                email: form.email.trim().toLowerCase(),
            });

            setPendingPayload(payload);
            setIsOtpOpen(true);

            toast({
                title: "OTP sent",
                description: "Please check your email",
                status: "success",
                position: "bottom",
            });

        } catch (error) {
            toast({
                title: "Failed to send OTP",
                description: error.response?.data?.message || "Something went wrong",
                status: "error",
                position: "top",
            });
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async () => {
        if (otp.length !== 6) {
            return toast({
                title: "Invalid OTP",
                status: "error",
                position: "top",
            });
        }

        try {
            setLoading(true);

            await api.post("/auth/register/verify", {
                email: form.email.trim().toLowerCase(),
                otp,
                userData: pendingPayload,
            });

            toast({
                title: "Registration done successfully",
                status: "success",
                position: "bottom",
            });

            setIsOtpOpen(false);
            navigate("/login");

        } catch (error) {
            toast({
                title: "OTP verification failed",
                description: error.response?.data?.message || "Invalid OTP",
                status: "error",
                position: "top",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title={t("createAccount")}
            subtitle={t("registerSub")}
        >
            <SeoHead title="Register — Sarthi" noIndex />
            <Box>

                {/* Progress */}
                <Box mb={6}>
                    <HStack justify="space-between" mb={1}>
                        <Text fontSize="sm" fontWeight="600">
                            Step {step} of 3
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                            {step === 1 && "Personal Info"}
                            {step === 2 && "Address"}
                            {step === 3 && "Security"}
                        </Text>
                    </HStack>

                    <Progress
                        value={(step / 3) * 100}
                        size="sm"
                        borderRadius="full"
                        bg="teal.100"
                        sx={{
                            "& > div": {
                                background: "linear-gradient(90deg, #14e3c3, #0bbfa5)",
                                transition: "width 0.4s ease",
                            },
                        }}
                    />
                </Box>

                {/* FORM */}
                <Stack spacing={6}>

                    {step === 1 && (
                        <>
                            <Text fontWeight="600">Personal Information</Text>

                            <Stack spacing={4}>
                                <Input
                                    name="fullName"
                                    placeholder="Full Name"
                                    onChange={handleChange}
                                    value={form.fullName}
                                />

                                <Input
                                    name="email"
                                    placeholder="Email Address"
                                    onChange={handleChange}
                                    value={form.email}
                                />

                                <Stack direction={{ base: "column", sm: "row" }} align="stretch" spacing={4}>
                                    <FormControl>
                                        <FormLabel fontSize="sm" fontWeight="600">
                                            Mobile Number
                                        </FormLabel>
                                        <Input
                                            name="mobile"
                                            placeholder="10-digit mobile"
                                            maxLength={10}
                                            onChange={handleChange}
                                            value={form.mobile}
                                        />
                                    </FormControl>

                                    <FormControl>
                                        <FormLabel fontSize="sm" fontWeight="600">
                                            Date of Birth
                                        </FormLabel>
                                        <Input
                                            name="dob"
                                            type="date"
                                            max={new Date().toISOString().split("T")[0]}
                                            onChange={handleChange}
                                            value={form.dob}
                                        />
                                    </FormControl>
                                </Stack>

                                {/* Gender */}
                                <Box>
                                    <Text fontSize="sm" fontWeight="600" mb={2}>
                                        Gender
                                    </Text>

                                    <HStack spacing={4}>
                                        <Flex
                                            flex="1"
                                            align="center"
                                            justify="center"
                                            gap={2}
                                            py={3}
                                            borderRadius="xl"
                                            cursor="pointer"
                                            border="2px solid"
                                            borderColor={form.gender === "male" ? "teal.400" : "gray.200"}
                                            bg={form.gender === "male" ? "teal.50" : "white"}
                                            color={form.gender === "male" ? "teal.600" : "gray.600"}
                                            fontWeight="600"
                                            transition="all 0.25s ease"
                                            _hover={{
                                                borderColor: "teal.300",
                                                transform: "translateY(-1px)",
                                            }}
                                            onClick={() => setForm({ ...form, gender: "male" })}
                                        >
                                            <FaMale size={18} />
                                            Male
                                        </Flex>

                                        <Flex
                                            flex="1"
                                            align="center"
                                            justify="center"
                                            gap={2}
                                            py={3}
                                            borderRadius="xl"
                                            cursor="pointer"
                                            border="2px solid"
                                            borderColor={form.gender === "female" ? "pink.400" : "gray.200"}
                                            bg={form.gender === "female" ? "pink.50" : "white"}
                                            color={form.gender === "female" ? "pink.500" : "gray.600"}
                                            fontWeight="600"
                                            transition="all 0.25s ease"
                                            _hover={{
                                                borderColor: "pink.300",
                                                transform: "translateY(-1px)",
                                            }}
                                            onClick={() => setForm({ ...form, gender: "female" })}
                                        >
                                            <FaFemale size={18} />
                                            Female
                                        </Flex>
                                    </HStack>
                                </Box>
                            </Stack>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <Text fontWeight="600">Address Details</Text>
                            <Stack spacing={4}>
                                <Input name="street" placeholder="Street Address" onChange={handleChange} value={form.street} />
                                <HStack>
                                    <Input name="city" placeholder="City" onChange={handleChange} value={form.city} />
                                    <Input name="pincode" placeholder="Pincode" onChange={handleChange} value={form.pincode} />
                                </HStack>
                                <Input name="state" placeholder="State" onChange={handleChange} value={form.state} />
                            </Stack>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <Input
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={form.password}
                                onChange={handleChange}
                            />

                            <Input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm Password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                            />
                        </>
                    )}

                    {/* ACTIONS */}
                    <HStack justify="space-between" pt={2}>
                        {step > 1 ? (
                            <Button variant="solid" onClick={() => setStep(step - 1)}>
                                Back
                            </Button>
                        ) : (
                            <Box />
                        )}

                        {step < 3 ? (
                            <Button
                                variant="primary"
                                onClick={nextStep}
                                isDisabled={
                                    (step === 1 && !isStep1Valid) ||
                                    (step === 2 && !isStep2Valid)
                                }
                            >
                                Continue
                            </Button>
                        ) : (
                            <Button
                                variant="primary"
                                onClick={submit}
                                isDisabled={!isStep3Valid}
                                isLoading={loading}
                            >
                                Register
                            </Button>
                        )}
                    </HStack>

                    <Text fontSize="sm" textAlign="center">
                        Already have an account?{" "}
                        <Text as={RouterLink} to="/login" color="brand.500" fontWeight="600">
                            Login
                        </Text>
                    </Text>
                </Stack>
            </Box>

            {/* OTP MODAL REMAINS SAME */}
            <Modal isOpen={isOtpOpen} onClose={() => { }} isCentered>
                <ModalOverlay />
                <ModalContent borderRadius="2xl">
                    <ModalHeader textAlign="center">
                        Verify Your Email
                    </ModalHeader>

                    <ModalBody>
                        <Text fontSize="sm" color="gray.500" textAlign="center" mb={4}>
                            Enter the 6-digit OTP sent to {form.email}
                        </Text>

                        <HStack justify="center">
                            <PinInput otp value={otp} onChange={setOtp} size="lg">
                                <PinInputField />
                                <PinInputField />
                                <PinInputField />
                                <PinInputField />
                                <PinInputField />
                                <PinInputField />
                            </PinInput>
                        </HStack>
                    </ModalBody>

                    <ModalFooter>
                        <Button
                            variant="primary"
                            w="100%"
                            onClick={verifyOtp}
                            isLoading={loading}
                        >
                            Verify OTP
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

        </AuthLayout>
    );
};

export default Register;