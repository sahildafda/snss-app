import { useEffect, useState } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    ModalCloseButton,
    Button,
    HStack,
    VStack,
    Text,
    Image,
    Spinner,
    Center,
    Box,
    Icon,
    useToast,
} from "@chakra-ui/react";
import { FaDownload, FaShareAlt, FaSquare, FaMobileAlt } from "react-icons/fa";
import { generateBlogShareImage } from "../utils/blogImageGenerator";
import { useLanguage } from "../context/LanguageContext";

const SharePhotoModal = ({ isOpen, onClose, blog }) => {
    const toast = useToast();
    const { t } = useLanguage();
    const [format, setFormat] = useState("post"); // "post" | "story"
    const [generated, setGenerated] = useState({
        key: "",
        dataUrl: "",
        blob: null,
        fileName: "",
    });

    const requestKey = isOpen && blog ? `${blog._id || blog.slug}:${format}` : "";

    useEffect(() => {
        if (!requestKey || !blog) return undefined;
        let active = true;

        generateBlogShareImage(blog, format).then((res) => {
            if (!active) return;
            setGenerated({
                key: requestKey,
                dataUrl: res.dataUrl,
                blob: res.blob,
                fileName: res.fileName,
            });
        });

        return () => {
            active = false;
        };
    }, [requestKey, blog, format]);

    const loading = Boolean(requestKey) && generated.key !== requestKey;

    const handleDownload = () => {
        if (!generated.dataUrl) return;
        const link = document.createElement("a");
        link.href = generated.dataUrl;
        link.download = generated.fileName || "sarthi-share.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
            title: "Photo downloaded!",
            description: "Ready to upload as a Post or WhatsApp/Instagram Story.",
            status: "success",
            duration: 3000,
        });
    };

    const handleSharePhoto = async () => {
        if (!generated.blob) return;

        const file = new File([generated.blob], generated.fileName || "sarthi-post.png", {
            type: "image/png",
        });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    files: [file],
                    title: blog?.title || "Sarthi Insights",
                    text: `${blog?.title || ""}\n\nRead more at ${window.location.origin}/blogs/${blog?.slug || ""}`,
                });
                return;
            } catch {
                // fall back silently if cancelled
                return;
            }
        }

        // Fallback on desktop browsers without file share support
        handleDownload();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg" scrollBehavior="inside">
            <ModalOverlay backdropFilter="blur(5px)" />
            <ModalContent rounded="2xl" mx={4}>
                <ModalHeader pb={2}>
                    <Text fontSize="lg" fontWeight="700" color="brand.700">
                        {t("shareAsPhoto")}
                    </Text>
                    <Text fontSize="xs" color="gray.500" fontWeight="normal" mt={0.5}>
                        Choose Post (1:1) or Story (9:16) to download or share on WhatsApp & Instagram.
                    </Text>
                </ModalHeader>
                <ModalCloseButton />

                <ModalBody bg="gray.50" py={5}>
                    <VStack spacing={4}>
                        {/* Format Switcher */}
                        <HStack bg="white" p={1.5} rounded="full" shadow="sm" border="1px solid" borderColor="gray.200">
                            <Button
                                size="xs"
                                rounded="full"
                                px={4}
                                variant={format === "post" ? "primary" : "ghost"}
                                leftIcon={<Icon as={FaSquare} />}
                                onClick={() => setFormat("post")}
                            >
                                Post (1:1)
                            </Button>
                            <Button
                                size="xs"
                                rounded="full"
                                px={4}
                                variant={format === "story" ? "primary" : "ghost"}
                                leftIcon={<Icon as={FaMobileAlt} />}
                                onClick={() => setFormat("story")}
                            >
                                Story / Status (9:16)
                            </Button>
                        </HStack>

                        {/* Preview Canvas Output */}
                        {loading ? (
                            <Center h="340px" w="full">
                                <Spinner size="lg" color="brand.500" />
                            </Center>
                        ) : (
                            <Box
                                rounded="2xl"
                                overflow="hidden"
                                shadow="lg"
                                border="1px solid"
                                borderColor="gray.200"
                                bg="white"
                                maxH="430px"
                                display="flex"
                                justifyContent="center"
                            >
                                <Image
                                    src={generated.dataUrl}
                                    alt="Generated Share Graphic"
                                    maxH="430px"
                                    objectFit="contain"
                                />
                            </Box>
                        )}
                    </VStack>
                </ModalBody>

                <ModalFooter gap={2.5} flexWrap="wrap">
                    <Button
                        variant="outline"
                        colorScheme="teal"
                        rounded="full"
                        leftIcon={<Icon as={FaDownload} />}
                        isDisabled={loading}
                        onClick={handleDownload}
                    >
                        {t("downloadPhoto")}
                    </Button>
                    <Button
                        variant="primary"
                        rounded="full"
                        leftIcon={<Icon as={FaShareAlt} />}
                        isDisabled={loading}
                        onClick={handleSharePhoto}
                    >
                        {t("sharePhotoNow")}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default SharePhotoModal;
