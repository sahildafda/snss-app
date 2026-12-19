import {
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    HStack,
    Icon,
    useToast,
    useDisclosure,
    Wrap,
    WrapItem,
} from "@chakra-ui/react";
import {
    FaShareAlt,
    FaWhatsapp,
    FaFacebookF,
    FaLinkedinIn,
    FaLink,
    FaTwitter,
    FaImage,
} from "react-icons/fa";
import { useLanguage } from "../context/LanguageContext";
import SharePhotoModal from "./SharePhotoModal";

const getShareUrl = (blog) => `${window.location.origin}/blogs/${blog.slug}`;

export const ShareBar = ({ blog }) => {
    const toast = useToast();
    const { t } = useLanguage();
    const { isOpen, onOpen, onClose } = useDisclosure();

    const url = getShareUrl(blog);
    const shareText = `${blog.title} — ${blog.excerpt}\n\nRead on Sarthi: ${url}`;

    const copyLink = () => {
        navigator.clipboard?.writeText(url);
        toast({ title: t("linkCopied"), status: "success", duration: 2000 });
    };

    const nativeShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: blog.title,
                    text: blog.excerpt,
                    url,
                });
            } catch {
                // user cancelled
            }
        }
    };

    return (
        <>
            <Wrap spacing={2.5}>
                <WrapItem>
                    <Button
                        size="sm"
                        variant="primary"
                        rounded="full"
                        leftIcon={<Icon as={FaImage} />}
                        onClick={onOpen}
                    >
                        {t("shareAsPhoto")}
                    </Button>
                </WrapItem>

                <WrapItem>
                    <Button
                        as="a"
                        href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="sm"
                        bg="#25D366"
                        color="white"
                        rounded="full"
                        leftIcon={<Icon as={FaWhatsapp} />}
                        _hover={{ bg: "#1EBE5D" }}
                    >
                        {t("shareWhatsapp")}
                    </Button>
                </WrapItem>

                <WrapItem>
                    <Button
                        size="sm"
                        variant="outline"
                        colorScheme="teal"
                        bg="white"
                        rounded="full"
                        leftIcon={<Icon as={FaLink} />}
                        onClick={copyLink}
                    >
                        {t("copyLink")}
                    </Button>
                </WrapItem>

                <WrapItem>
                    <Button
                        as="a"
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="sm"
                        colorScheme="facebook"
                        variant="outline"
                        bg="white"
                        rounded="full"
                        leftIcon={<Icon as={FaFacebookF} />}
                    >
                        Facebook
                    </Button>
                </WrapItem>

                <WrapItem>
                    <Button
                        as="a"
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="sm"
                        colorScheme="linkedin"
                        variant="outline"
                        bg="white"
                        rounded="full"
                        leftIcon={<Icon as={FaLinkedinIn} />}
                    >
                        LinkedIn
                    </Button>
                </WrapItem>

                <WrapItem>
                    <Button
                        as="a"
                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(blog.title)}&url=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        size="sm"
                        colorScheme="twitter"
                        variant="outline"
                        bg="white"
                        rounded="full"
                        leftIcon={<Icon as={FaTwitter} />}
                    >
                        Post
                    </Button>
                </WrapItem>

                {typeof navigator !== "undefined" && navigator.share && (
                    <WrapItem>
                        <Button
                            size="sm"
                            variant="outline"
                            colorScheme="teal"
                            bg="white"
                            rounded="full"
                            leftIcon={<Icon as={FaShareAlt} />}
                            onClick={nativeShare}
                        >
                            {t("shareArticle")}
                        </Button>
                    </WrapItem>
                )}
            </Wrap>

            <SharePhotoModal isOpen={isOpen} onClose={onClose} blog={blog} />
        </>
    );
};

const ShareBlogMenu = ({ blog, size = "xs" }) => {
    const toast = useToast();
    const { t } = useLanguage();
    const { isOpen, onOpen, onClose } = useDisclosure();

    const url = getShareUrl(blog);
    const shareText = `${blog.title}\n\n${blog.excerpt}\n\nRead on Sarthi: ${url}`;

    const copyLink = () => {
        navigator.clipboard?.writeText(url);
        toast({ title: t("linkCopied"), status: "success", duration: 2000 });
    };

    const handleNativeOrMenu = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: blog.title,
                    text: blog.excerpt,
                    url,
                });
            } catch {
                // cancelled
            }
        }
    };

    return (
        <>
            <Menu placement="top-end">
                <MenuButton
                    as={Button}
                    size={size}
                    variant="outline"
                    colorScheme="teal"
                    rounded="full"
                    leftIcon={<Icon as={FaShareAlt} />}
                >
                    {t("shareArticle")}
                </MenuButton>
                <MenuList rounded="xl" shadow="lg" zIndex={1200} fontSize="sm">
                    <MenuItem
                        icon={<Icon as={FaImage} color="purple.600" />}
                        fontWeight="600"
                        onClick={onOpen}
                    >
                        {t("shareAsPhoto")}
                    </MenuItem>
                    <MenuItem
                        as="a"
                        href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon as={FaWhatsapp} color="#25D366" />}
                    >
                        {t("shareWhatsapp")}
                    </MenuItem>
                    <MenuItem icon={<Icon as={FaLink} color="brand.600" />} onClick={copyLink}>
                        {t("copyLink")}
                    </MenuItem>
                    <MenuItem
                        as="a"
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon as={FaFacebookF} color="blue.600" />}
                    >
                        Facebook
                    </MenuItem>
                    <MenuItem
                        as="a"
                        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={<Icon as={FaLinkedinIn} color="blue.700" />}
                    >
                        LinkedIn
                    </MenuItem>
                    {typeof navigator !== "undefined" && navigator.share && (
                        <MenuItem icon={<Icon as={FaShareAlt} />} onClick={handleNativeOrMenu}>
                            <HStack><span>More Apps...</span></HStack>
                        </MenuItem>
                    )}
                </MenuList>
            </Menu>

            <SharePhotoModal isOpen={isOpen} onClose={onClose} blog={blog} />
        </>
    );
};

export default ShareBlogMenu;
