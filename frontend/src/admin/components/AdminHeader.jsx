import {
    Flex,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Text,
    HStack,
    Box,
    Button,
    Image,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const AdminHeader = () => {
    const navigate = useNavigate();

    const admin = {
        name: "Admin",
        avatar: "",
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <Flex
            bg="white"
            px={6}
            py={4}
            align="center"
            justify="space-between"
            borderBottom="1px solid"
            borderColor="gray.100"
        >
            <HStack direction="row" align="center" spacing={4}>
                <Image src="/sarthi-logo-new.jpeg" width={"50px"} />
                {/* ===== LEFT: LOGO ===== */}
                <Text
                    fontSize="xl"
                    fontWeight="bold"
                    color="teal.500"
                    cursor="pointer"
                    onClick={() => navigate("/admin/dashboard")}
                >
                    Sarthi, Admin
                </Text>
            </HStack>

            {/* ===== RIGHT: AVATAR MENU ===== */}
            <Menu>
                <MenuButton>
                    <HStack spacing={3}>
                        <Text fontWeight="medium">{admin.name}</Text>
                        <Avatar
                            size="sm"
                            name={admin.name}
                            src={admin.avatar}
                        />
                    </HStack>
                </MenuButton>

                <MenuList>
                    <MenuItem onClick={handleLogout} color="red.500">
                        Logout
                    </MenuItem>
                </MenuList>
            </Menu>
        </Flex>
    );
};

export default AdminHeader;