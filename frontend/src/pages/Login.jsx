import {
    Button,
    Input,
    InputGroup,
    InputRightElement,
    IconButton,
    Stack,
    Text,
    Flex,
    Heading,
    useToast,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalCloseButton,
    useDisclosure,
    HStack,
    PinInput,
    PinInputField,
    FormControl,
    FormLabel,
} from "@chakra-ui/react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import AuthLayout from "../layouts/AuthLayout";
import SeoHead from "../components/SeoHead";
import api from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const Login = () => {
    const toast = useToast();
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Forgot Password state
    const { isOpen: isForgotOpen, onOpen: openForgot, onClose: closeForgot } = useDisclosure();
    const [forgotStep, setForgotStep] = useState(1);
    const [resetEmail, setResetEmail] = useState("");
    const [resetOtp, setResetOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [resetLoading, setResetLoading] = useState(false);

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

    const handleLogin = async (e) => {
        e?.preventDefault();
        if (!email || !password) {
            toast({
                title: "Missing fields",
                description: "Please enter email and password",
                status: "warning",
                duration: 3000,
                isClosable: true,
            });
            return;
        }

        try {
            setLoading(true);
            const res = await api.post("/auth/login", {
                email: email.trim().toLowerCase(),
                password,
            });

            const { token, user } = res.data;
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            toast({
                title: "Login successful",
                description: `Welcome back, ${user.name}!`,
                status: "success",
                duration: 2500,
                isClosable: true,
            });

            if (user.role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/user/dashboard");
            }
        } catch (error) {
            toast({
                title: "Login failed",
                description:
                    error.response?.data?.message || "Invalid email or password",
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSendResetOtp = async () => {
        if (!resetEmail.trim()) {
            return toast({ title: "Please enter your email", status: "warning" });
        }
        try {
            setResetLoading(true);
            await api.post("/auth/forgot-password/initiate", {
                email: resetEmail.trim().toLowerCase(),
            });
            toast({
                title: "OTP sent to your email",
                status: "success",
            });
            setForgotStep(2);
        } catch (error) {
            toast({
                title: error.response?.data?.message || "Failed to send OTP",
                status: "error",
            });
        } finally {
            setResetLoading(false);
        }
    };

    const handleConfirmReset = async () => {
        if (resetOtp.length !== 6) {
            return toast({ title: "Enter the 6-digit OTP", status: "warning" });
        }
        if (newPassword.length < 6) {
            return toast({ title: "Password must be at least 6 characters", status: "warning" });
        }
        try {
            setResetLoading(true);
            await api.post("/auth/forgot-password/reset", {
                email: resetEmail.trim().toLowerCase(),
                otp: resetOtp,
                newPassword,
            });
            toast({
                title: "Password updated!",
                description: "You can now login with your new password.",
                status: "success",
            });
            setForgotStep(1);
            setResetOtp("");
            setNewPassword("");
            closeForgot();
        } catch (error) {
            toast({
                title: error.response?.data?.message || "Reset failed",
                status: "error",
            });
        } finally {
            setResetLoading(false);
        }
    };

    return (
        <AuthLayout title="" subtitle="">
            <SeoHead title="Login — Sarthi" noIndex />
            <Flex flex="1" align="center" justify="center" px={{ base: 2, md: 8 }} py={{ base: 4, md: 10 }}>
                <Stack as="form" onSubmit={handleLogin} spacing={5} minW="100%">
                    <Stack spacing={1}>
                        <Heading size="lg" color="gray.800">{t("welcomeBack")}</Heading>
                        <Text color="gray.500" fontSize="sm">
                            {t("loginSub")}
                        </Text>
                    </Stack>

                    <FormControl>
                        <FormLabel fontSize="sm" fontWeight="600">{t("emailAddress")}</FormLabel>
                        <Input
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </FormControl>

                    <FormControl>
                        <Flex justify="space-between" align="center" mb={1}>
                            <FormLabel fontSize="sm" fontWeight="600" mb={0}>{t("password")}</FormLabel>
                            <Button
                                variant="link"
                                size="xs"
                                color="brand.600"
                                onClick={() => {
                                    setResetEmail(email);
                                    setForgotStep(1);
                                    openForgot();
                                }}
                            >
                                {t("forgotPassword")}
                            </Button>
                        </Flex>
                        <InputGroup>
                            <Input
                                placeholder="Enter password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <InputRightElement h="46px">
                                <IconButton
                                    aria-label="Toggle password"
                                    icon={showPassword ? <FiEyeOff /> : <FiEye />}
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setShowPassword(!showPassword)}
                                />
                            </InputRightElement>
                        </InputGroup>
                    </FormControl>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        rounded="full"
                        isLoading={loading}
                    >
                        {t("login")}
                    </Button>

                    <Text textAlign="center" fontSize="sm" color="gray.600">
                        {t("noAccount")}{" "}
                        <Text
                            as={Link}
                            to="/register"
                            color="brand.600"
                            fontWeight="700"
                            display="inline"
                        >
                            {t("registerNow")}
                        </Text>
                    </Text>

                    <Text textAlign="center" fontSize="xs" color="gray.400">
                        <Text as={Link} to="/home" _hover={{ color: "brand.600" }}>
                            ← {t("backToHome")}
                        </Text>
                    </Text>
                </Stack>
            </Flex>

            {/* FORGOT PASSWORD MODAL */}
            <Modal isOpen={isForgotOpen} onClose={closeForgot} isCentered>
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded="2xl" mx={4}>
                    <ModalHeader>Reset Password</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        {forgotStep === 1 ? (
                            <Stack spacing={4}>
                                <Text fontSize="sm" color="gray.600">
                                    Enter your registered email address and we'll send a 6-digit OTP to reset your password.
                                </Text>
                                <Input
                                    type="email"
                                    placeholder="Registered email"
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                />
                            </Stack>
                        ) : (
                            <Stack spacing={4}>
                                <Text fontSize="sm" color="gray.600" textAlign="center">
                                    Enter the 6-digit OTP sent to <strong>{resetEmail}</strong>
                                </Text>
                                <HStack justify="center">
                                    <PinInput otp value={resetOtp} onChange={setResetOtp} size="md">
                                        <PinInputField />
                                        <PinInputField />
                                        <PinInputField />
                                        <PinInputField />
                                        <PinInputField />
                                        <PinInputField />
                                    </PinInput>
                                </HStack>
                                <FormControl>
                                    <FormLabel fontSize="sm">New Password</FormLabel>
                                    <Input
                                        type="password"
                                        placeholder="Minimum 6 characters"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                    />
                                </FormControl>
                            </Stack>
                        )}
                    </ModalBody>
                    <ModalFooter>
                        {forgotStep === 1 ? (
                            <Button
                                variant="primary"
                                w="full"
                                rounded="full"
                                isLoading={resetLoading}
                                onClick={handleSendResetOtp}
                            >
                                Send Reset OTP
                            </Button>
                        ) : (
                            <Stack w="full" spacing={2}>
                                <Button
                                    variant="primary"
                                    w="full"
                                    rounded="full"
                                    isLoading={resetLoading}
                                    onClick={handleConfirmReset}
                                >
                                    Verify & Update Password
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setForgotStep(1)}
                                >
                                    Change Email
                                </Button>
                            </Stack>
                        )}
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </AuthLayout>
    );
};

export default Login;
