import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';

import { ApiError, errorMessage } from '@/api/client';
import { identifyStudent, submitAttendance } from '@/api/endpoints';
import type { AttendanceType, TodayClass } from '@/api/types';
import { Screen } from '@/components/screen';
import { Button, Card, Heading, Message, TextField } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import { PhotoCapture } from '@/features/camera/photo-capture';
import { QrScanner } from '@/features/camera/qr-scanner';
import { subjectName } from '@/tablet/classes';
import { useTablet, type Notice } from '@/tablet/tablet-context';

import { ResultView, type Result } from './result-view';
import { StudentPicker } from './student-picker';

const IDLE_MS = 60_000;
const RESULT_MS = 5000;
const NOT_CONFIRMED = 'The attendance is NOT confirmed.';

type Props = { cls: TodayClass; type: AttendanceType; method: 'qr' | 'manual' };

/** Who is checking in. `token` is set after their QR code was scanned. */
type Who = { id: string; name: string; token?: string };

export function CheckInScreen(props: Props) {
  // Fixed when the check-in starts, so a background refresh cannot change them.
  const [{ cls, type, method }] = useState(props);
  const { getToken, handleRemoved, showNotice, refresh } = useTablet();
  const router = useRouter();

  const [who, setWho] = useState<Who | null>(null);
  const [password, setPassword] = useState('');
  const [photo, setPhoto] = useState('');
  const [camera, setCamera] = useState<'qr' | 'photo' | null>(method === 'qr' ? 'qr' : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const working = useRef(false);
  const unconfirmed = useRef(false);
  const left = useRef(false);
  const lastTouch = useRef(0);

  const label = type === 'In' ? 'Time In' : 'Time Out';
  const subject = subjectName(cls);
  const heading = `${subject} • ${cls.section.name} • ${label}`;

  const touch = useCallback(() => {
    lastTouch.current = Date.now();
  }, []);

  /** Back to the main screen. Everything typed here is dropped with this screen. */
  const leave = useCallback(
    (notice?: Notice) => {
      if (left.current) return;
      left.current = true;
      if (notice) showNotice(notice);
      router.back();
    },
    [router, showNotice],
  );

  function clearStudent() {
    setWho(null);
    setPassword('');
    setPhoto('');
    setCamera(null);
  }

  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
    };
  }, []);

  // A shared tablet: give up on a student who walked away.
  useEffect(() => {
    if (result) return;
    touch();
    const timer = setInterval(() => {
      if (working.current || Date.now() - lastTouch.current < IDLE_MS) return;
      leave(
        unconfirmed.current
          ? { kind: 'error', text: `The last check-in timed out. ${NOT_CONFIRMED}` }
          : undefined,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [result, leave, touch]);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => leave(), RESULT_MS);
    return () => clearTimeout(timer);
  }, [result, leave]);

  // The answer must not be lost by leaving while it is on its way.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => working.current);
    return () => subscription.remove();
  }, []);

  /** Runs one request at a time, so a double tap sends nothing twice. */
  async function run(task: (token: string) => Promise<void>) {
    const token = getToken();
    if (working.current || !token) return;
    working.current = true;
    setBusy(true);
    setError('');
    try {
      await task(token);
    } catch (e) {
      if (!left.current) handleError(e);
    } finally {
      working.current = false;
      touch();
      setBusy(false);
    }
  }

  function handleError(e: unknown) {
    if (handleRemoved(e)) return;
    const status = e instanceof ApiError ? e.status : 0;
    const code = e instanceof ApiError ? e.code : '';
    const text = errorMessage(e);

    if (code === 'NOT_IN_CLASS' || code === 'TOO_MANY_ATTEMPTS') {
      leave({ kind: 'error', text });
      return;
    }
    if (status === 409) {
      refresh();
      leave(
        code === 'ALREADY_RECORDED' && unconfirmed.current
          ? { kind: 'success', text: `Your first attempt was saved. ${text}` }
          : { kind: 'error', text },
      );
      return;
    }
    if (code === 'MUST_CHANGE_PASSWORD') {
      clearStudent();
      setBlocked(`${text} Sign in on the website and set your own password first.`);
      return;
    }
    if (code === 'WRONG_PASSWORD') setPassword('');
    if (code === 'PHOTO_INVALID') setPhoto('');
    if (code === 'STUDENT_QR_INVALID' || code === 'STUDENT_TOKEN_INVALID') clearStudent();
    setError(text);
  }

  function identify(code: string) {
    setCamera(null);
    run(async (token) => {
      const answer = await identifyStudent(token, cls.id, code);
      if (left.current) return;
      setWho({ id: answer.student.id, name: answer.student.name, token: answer.studentToken });
    });
  }

  function submit() {
    run(async (token) => {
      if (!who || !photo) return;
      const base = { classId: cls.id, type, photo };
      try {
        const answer = await submitAttendance(
          token,
          who.token
            ? { ...base, studentToken: who.token }
            : { ...base, studentId: who.id, password },
        );
        refresh();
        if (left.current) return;
        clearStudent();
        setResult({
          name: answer.student.name,
          subject,
          type: answer.record.type,
          status: answer.record.status,
          time: answer.record.time,
        });
      } catch (e) {
        // No answer, or a server fault: it may or may not have been saved.
        const status = e instanceof ApiError ? e.status : 0;
        if (status !== 0 && status < 500) throw e;
        unconfirmed.current = true;
        if (!left.current) setError(`${errorMessage(e)} ${NOT_CONFIRMED} Try again.`);
      }
    });
  }

  function cancel() {
    if (!working.current) leave();
  }

  function openCamera(which: 'qr' | 'photo') {
    setError('');
    touch();
    setCamera(which);
  }

  const needsPassword = Boolean(who) && !who?.token && !password;

  return (
    <View style={styles.root} onTouchStart={touch} onTouchMove={touch}>
      <Screen>
        <Card>
          <Heading title={`${label} • ${subject}`} subtitle={cls.section.name} />
        </Card>

        {result ? (
          <ResultView result={result} onNext={() => leave()} />
        ) : (
          <Card>
            {error ? <Message kind="error">{error}</Message> : null}

            {blocked ? (
              <>
                <Message kind="warning">{blocked}</Message>
                <Button label="Next Student" onPress={cancel} />
              </>
            ) : null}

            {!blocked && !who && method === 'manual' ? (
              <StudentPicker
                students={cls.students}
                onActivity={touch}
                onSelect={(student) => {
                  setError('');
                  setWho(student);
                }}
              />
            ) : null}

            {!blocked && !who && method === 'qr' ? (
              <Button
                label="Scan My QR"
                loading={busy}
                loadingLabel="Checking..."
                onPress={() => openCamera('qr')}
              />
            ) : null}

            {who ? (
              <>
                <Text style={styles.name}>{who.token ? `Hi, ${who.name}` : who.name}</Text>
                {who.token ? null : (
                  <>
                    <Button
                      label="Not you? Change name"
                      variant="secondary"
                      disabled={busy}
                      onPress={() => {
                        setError('');
                        clearStudent();
                      }}
                    />
                    <TextField
                      label="PASSWORD"
                      password
                      value={password}
                      editable={!busy}
                      onChangeText={(value) => {
                        touch();
                        setPassword(value);
                      }}
                    />
                  </>
                )}
                {photo ? (
                  <Image
                    source={{ uri: photo }}
                    style={styles.photo}
                    contentFit="contain"
                    accessibilityLabel="Your attendance photo"
                  />
                ) : null}
                <Button
                  label={photo ? 'Retake Photo' : 'Take Photo'}
                  variant={photo ? 'secondary' : 'primary'}
                  disabled={busy || needsPassword}
                  onPress={() => openCamera('photo')}
                />
                {photo ? (
                  <Button
                    label={`Submit ${label}`}
                    disabled={needsPassword}
                    loading={busy}
                    loadingLabel="Submitting..."
                    onPress={submit}
                  />
                ) : null}
              </>
            ) : null}

            {blocked ? null : (
              <Button label="Cancel" variant="secondary" disabled={busy} onPress={cancel} />
            )}
          </Card>
        )}

        {camera === 'qr' ? (
          <QrScanner
            title={`Scan My QR • ${heading}`}
            kind="student"
            initialFacing="front"
            onCode={identify}
            onTouch={touch}
            // Closing the scanner cancels the check-in.
            onClose={() => leave()}
          />
        ) : null}
        {camera === 'photo' ? (
          <PhotoCapture
            title={heading}
            onTouch={touch}
            onClose={() => setCamera(null)}
            onCaptured={(uri) => {
              touch();
              setPhoto(uri);
              setCamera(null);
            }}
          />
        ) : null}
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  name: { fontFamily: Fonts.heading, fontSize: 28, color: Colors.white, textAlign: 'center' },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: Radius.field },
});
