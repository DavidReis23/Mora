"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { useAvatarUrl } from "@/hooks/useAvatarUrl";

import type { Profile } from "@/lib/profile";

import {
  loadUserProfile,
  saveUserProfile,
  validateAvatar,
  validateProfileName,
} from "@/lib/profileService";

type FeedbackType = "success" | "error" | "info" | "";

export function useClientProfile() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [draftName, setDraftName] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const previewUrlRef = useRef<string | null>(null);

  const [removeRequested, setRemoveRequested] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<FeedbackType>("");

  const avatarUrl = useAvatarUrl(supabase, profile?.avatarPath ?? null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const loadedProfile = await loadUserProfile(supabase);

        if (!active) return;

        if (!loadedProfile) {
          router.replace("/login");
          return;
        }

        setProfile(loadedProfile);
        setDraftName(loadedProfile.name);
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        if (active) {
          setMessage("Não foi possível carregar seu perfil.");
          setMessageType("error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  useEffect(() => {
    const previewRef = previewUrlRef;

    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  function clearPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl(null);
  }

  const hasPhoto = Boolean(
    !removeRequested && (selectedFile || profile?.avatarPath),
  );

  const photoUrl = removeRequested
    ? null
    : selectedFile
      ? previewUrl
      : avatarUrl;

  const hasChanges = Boolean(
    profile &&
    (draftName.trim() !== profile.name ||
      selectedFile ||
      (removeRequested && profile.avatarPath)),
  );

  function selectAvatar(file: File) {
    if (busy) return;

    const error = validateAvatar(file);

    if (error) {
      setMessage(error);
      setMessageType("error");
      return;
    }

    clearPreview();

    const url = URL.createObjectURL(file);

    previewUrlRef.current = url;

    setPreviewUrl(url);
    setSelectedFile(file);
    setRemoveRequested(false);

    setMessage("Foto selecionada. Clique em salvar alterações para confirmar.");

    setMessageType("info");
  }

  function removeAvatar() {
    if (busy || !profile) return;

    setSelectedFile(null);
    clearPreview();

    if (profile.avatarPath) {
      setRemoveRequested(true);
      setMessage("Clique em salvar alterações para remover a foto.");
      setMessageType("info");
    } else {
      setRemoveRequested(false);
      setMessage("Seleção da foto cancelada.");
      setMessageType("info");
    }
  }

  async function saveChanges() {
    if (!profile || busy || !hasChanges) return;

    const name = draftName.trim();
    const nameError = validateProfileName(name);

    if (nameError) {
      setMessage(nameError);
      setMessageType("error");
      return;
    }

    setBusy(true);
    setMessage("");
    setMessageType("");

    try {
      const result = await saveUserProfile(supabase, {
        userId: profile.id,
        name,
        selectedFile,
        removeAvatar: removeRequested,
      });

      setProfile(result.profile);
      setDraftName(result.profile.name);
      setSelectedFile(null);

      clearPreview();

      setRemoveRequested(false);

      if (result.oldAvatarRemovalFailed) {
        setMessage("Perfil salvo, mas não foi possível excluir a foto antiga.");

        setMessageType("info");
        return;
      }

      setMessage("Alterações salvas com sucesso.");
      setMessageType("success");
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);

      setMessage("Não foi possível salvar as alterações. Tente novamente.");

      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  return {
    profile,
    draftName,
    setDraftName,
    loading,
    busy,
    message,
    messageType,
    photoUrl,
    hasPhoto,
    hasChanges,
    selectAvatar,
    removeAvatar,
    saveChanges,
  };
}
