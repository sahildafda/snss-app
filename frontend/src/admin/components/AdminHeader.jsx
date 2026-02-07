import {
    Flex,
    IconButton,
    Button
} from "@chakra-ui/react";
import { BellIcon, HamburgerIcon } from "@chakra-ui/icons";

const AdminHeader = ({ onOpen }) => {
    return (
        <Flex
            bg="white"
            px={4}
            py={4}
            align="center"
            justify="end"
            borderBottom="1px solid"
            borderColor="gray.100"
        >
            <IconButton
                icon={<HamburgerIcon />}
                display={{ base: "inline-flex", md: "none" }}
                onClick={onOpen}
                variant="ghost"
                aria-label="open menu"
            />

            <Flex gap={3}>
                <IconButton icon={<BellIcon />} variant="ghost" />
                <Button variant="primary" size="sm">
                    + New Session
                </Button>
            </Flex>
        </Flex>
    );
};

export default AdminHeader;